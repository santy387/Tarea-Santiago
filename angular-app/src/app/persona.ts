import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface Persona {
  Id?: number;
  Nombre: string;
  Apellido: string;
  Cedula: string;
  PrioridadId?: number;
  PrioridadNombre?: string;
}

export interface Prioridad {
  Id: number;
  Nombre: string;
}

@Injectable({
  providedIn: 'root',
})
export class PersonaService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/persona';

  getPersonas(): Observable<Persona[]> {
    return this.http.get<Persona[]>(this.apiUrl);
  }

  getPrioridades(): Observable<Prioridad[]> {
    return this.http.get<Prioridad[]>(`${this.apiUrl}/prioridades`);
  }

  createPersona(persona: Persona): Observable<any> {
    return this.http.post(this.apiUrl, persona);
  }

  updatePersona(id: number, persona: Persona): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, persona);
  }

  deletePersona(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
