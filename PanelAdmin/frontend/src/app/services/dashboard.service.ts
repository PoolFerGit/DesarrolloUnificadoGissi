import {
  Injectable
} from '@angular/core';

import {
  HttpClient
} from '@angular/common/http';


@Injectable({
  providedIn: 'root'
})
export class DashboardService {


  private apiUrl =
    'http://localhost:3001/api';


  constructor(
    private http: HttpClient
  ) {}


  obtenerDatosDashboard() {

    return this.http.get<any>(
      `${this.apiUrl}/dashboard/resumen`
    );

  }

}