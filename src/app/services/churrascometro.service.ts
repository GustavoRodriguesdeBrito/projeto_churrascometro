import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { Bebidas } from '../interfaces/bebidas.interface';
import { Comidas } from '../interfaces/comidas.interface';

@Injectable({
  providedIn: 'root',
})
export class ChurrascometroService {
  private API_URL = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  public getProteinas(): Observable<Comidas[]> {
    return this.http
      .get<Comidas[]>(`${this.API_URL}/proteinas`)
      .pipe(catchError(this.handleError));
  }

  // Adicionar getBebidas()

  public getBebidas(): Observable<Bebidas[]> {
    return this.http
      .get<Bebidas[]>(`${this.API_URL}/bebidas`)
      .pipe(catchError(this.handleError));
  }

  private handleError(err: HttpErrorResponse): Observable<any> {
    return throwError(() => console.log(err));
  }
}
