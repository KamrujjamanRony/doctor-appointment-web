import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CheckOnlineStatus {
  private http = inject(HttpClient);

  checkOnlineStatus(): Observable<any> {
    return this.http.get<any>(`https://www.google.com/favicon.ico`);
  }
}
