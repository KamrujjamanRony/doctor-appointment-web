
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environments';

@Injectable({
  providedIn: 'root'
})
export class AppointmentsService {
  private http = inject(HttpClient);

  getAppointment(): Observable<any> {
    const today = new Date();

    // from = today - 10 days
    const fromDate = new Date(today);
    fromDate.setDate(fromDate.getDate() - 10);

    // to = today + 15 days
    const toDate = new Date(today);
    toDate.setDate(toDate.getDate() + 15);

    // format YYYY-MM-DD
    const from = fromDate.toISOString().split('T')[0];
    const to = toDate.toISOString().split('T')[0];

    return this.http.get<any>(
      `${environment.rootApi}/Appointment?fromDate=${from}&toDate=${to}`
    );
  }


  getAppointmentData(from: any, to: any): Observable<any> {
    return this.http.get<any>(environment.rootApi + `/Appointment?fromDate=${from}&toDate=${to ? to : from}`);
  }

  getAppointmentDataById(id: any): Observable<any> {
    return this.http.get<any>(environment.rootApi + `/Appointment/GetAppointmentById?id=${id}`);
  }

  addAppointmentData(model: any | FormData): Observable<void> {
    return this.http.post<void>(`${environment.rootApi}/Appointment`, model);
  }

  updateAppointmentData(id: any, updateAppointmentDataRequest: any | FormData): Observable<any> {
    return this.http.put<any>(`${environment.rootApi}/Appointment/EditAppointment/${id}`, updateAppointmentDataRequest);
  }

  deleteAppointmentData(id: any): Observable<any> {
    return this.http.delete<any>(`${environment.rootApi}/Appointment/DeleteAppointment?id=${id}`);
  }

  deleteAllAppointmentData(from: any, to: any): Observable<any> {
    return this.http.delete<any>(environment.rootApi + `/Appointment/DeleteAppointmentFromTo?fromDate=${from}&toDate=${to ? to : from}`);
  }
}