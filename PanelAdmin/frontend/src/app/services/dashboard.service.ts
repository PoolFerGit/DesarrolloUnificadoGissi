import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private apiUrl = 'http://localhost:3001/api';

  constructor(
    private http: HttpClient
  ) {}

  obtenerDatosDashboard() {
    return forkJoin({
      eventos: this.http.get<any>(
        `${this.apiUrl}/eventos`
      ),

      productos: this.http.get<any>(
        `${this.apiUrl}/productos`
      ),

      usuarios: this.http.get<any>(
        `${this.apiUrl}/usuarios`
      )
    });
  }

}