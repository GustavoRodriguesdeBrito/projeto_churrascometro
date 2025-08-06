import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule, MatLabel } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatStepperModule } from '@angular/material/stepper';
import { tap } from 'rxjs';
import { ItemConsumo } from '../../interfaces/itemConsumo.interface';
import { ChurrascometroService } from '../../services/churrascometro.service';

@Component({
  selector: 'app-churrasco',
  templateUrl: './churrasco.component.html',
  imports: [
    MatStepperModule,
    MatLabel,
    MatInputModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatButtonModule,
    ReactiveFormsModule,
    CurrencyPipe,
    DatePipe,
  ],
  styleUrl: './churrasco.component.scss',
})
export class ChurrascoComponent implements OnInit {
  formPessoas: FormGroup;
  formProteinas!: FormGroup;
  formBebidas!: FormGroup;

  dataAtual: number | null = null;

  proteinas: { [key: string]: ItemConsumo } = {};
  bebidas: { [key: string]: ItemConsumo } = {};
  valor_total_churrasco = 0;

  listaProteinas = [
    { value: 'picanha', label: 'Picanha' },
    { value: 'linguiça', label: 'Linguiça' },
    { value: 'frango', label: 'Frango' },
    { value: 'queijo', label: 'Queijo' },
  ];

  listaBebidas = [
    { value: 'cerveja', label: 'Cerveja' },
    { value: 'refrigerante', label: 'Refrigerante' },
    { value: 'água', label: 'Água' },
    { value: 'suco', label: 'Suco' },
  ];

  checkValidator: ValidatorFn = (
    form: AbstractControl
  ): ValidationErrors | null => {
    const isChecked = Object.values(form.value).some((value) => value === true);
    return isChecked ? null : { required: true };
  };

  constructor(
    private fb: FormBuilder,
    private churrascoService: ChurrascometroService,
    private snackBar: MatSnackBar,
    private currencyPipe: CurrencyPipe
  ) {
    this.formPessoas = this.fb.group({
      adultos: [null, [Validators.required, Validators.min(1)]],
      criancas: [null, [Validators.required, Validators.min(0)]],
    });

    this.formProteinas = this.fb.group(
      this.listaProteinas.reduce(
        (acc, item) => ({ ...acc, [item.value]: [false] }),
        {}
      )
    );
    this.formProteinas.addValidators(this.checkValidator);

    this.formBebidas = this.fb.group(
      this.listaBebidas.reduce(
        (acc, item) => ({ ...acc, [item.value]: [false] }),
        {}
      )
    );
    this.formBebidas.addValidators(this.checkValidator);
  }

  ngOnInit(): void {
    this.churrascoService
      .getProteinas()
      .pipe(
        tap((proteinas) => {
          proteinas.forEach((proteina) => {
            this.proteinas[proteina.nome] = {
              preco: proteina.preco_kg,
              consumo_adulto: proteina.consumo_medio_adulto_g,
              consumo_crianca: proteina.consumo_medio_crianca_g,
              consumo_total: 0,
              valor_total: 0,
            };
          });
        })
      )
      .subscribe();

    this.churrascoService
      .getBebidas()
      .pipe(
        tap((bebidas) => {
          bebidas.forEach((bebida) => {
            this.bebidas[bebida.nome] = {
              preco: bebida.preco_unidade,
              consumo_adulto: bebida.consumo_medio_adulto_ml,
              consumo_crianca: bebida.consumo_medio_crianca_ml,
              consumo_total: 0,
              valor_total: 0,
            };
          });
        })
      )
      .subscribe();
  }

  calcular(): void {
    const { adultos, criancas } = this.formPessoas.value;

    // Calcular consumo e valores para proteínas
    Object.keys(this.proteinas).forEach((key) => {
      if (this.formProteinas.value[key]) {
        const item = this.proteinas[key];
        item.consumo_total =
          adultos * item.consumo_adulto + criancas * item.consumo_crianca;
        item.valor_total = (item.consumo_total / 1000) * item.preco;
      }
    });

    // Calcular consumo e valores para bebidas
    Object.keys(this.bebidas).forEach((key) => {
      if (this.formBebidas.value[key]) {
        const item = this.bebidas[key];
        item.consumo_total =
          adultos * item.consumo_adulto + criancas * item.consumo_crianca;
        item.valor_total = (item.consumo_total / 1000) * item.preco;
      }
    });

    // Calcular valor total do churrasco

    this.valor_total_churrasco = 0;
    this.valor_total_churrasco =
      Object.values(this.proteinas).reduce(
        (sum, item) => sum + item.valor_total,
        0
      ) +
      Object.values(this.bebidas).reduce(
        (sum, item) => sum + item.valor_total,
        0
      );

    //Mostrar notificação no fundo da tela
    this.snackBar.open(
      `Total: ${this.currencyPipe.transform(this.valor_total_churrasco)}`,
      'Ok',
      { duration: 3500 }
    );

    //Limpar formulários
    this.formPessoas.reset();
    this.formProteinas.reset();
    this.formBebidas.reset();

    this.dataAtual = Date.now();
  }
}
