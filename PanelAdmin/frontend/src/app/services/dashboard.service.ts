import {
  Injectable
} from '@angular/core';

import {
  HttpClient
} from '@angular/common/http';
import { environment } from '../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class DashboardService {


  private apiUrl =
    // pruebas: verificar Dashboard contra environment.apiUrl y el backend local.
    environment.apiUrl;


  constructor(
    private http: HttpClient
  ) {}


  obtenerDatosDashboard() {

    return this.http.get<any>(
      `${this.apiUrl}/dashboard/resumen`
    );

  }

}