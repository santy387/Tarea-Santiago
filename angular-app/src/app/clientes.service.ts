import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

export interface Cliente {
  id: number;
  nombre: string;
  correo?: string;
  telefono?: string;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root',
})
export class ClientesService {
  private readonly apiUrl = 'http://localhost:3000/api/clientes';
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<Cliente[]>(this.apiUrl);
  }

  create(cliente: Partial<Cliente>) {
    return this.http.post<Cliente>(this.apiUrl, cliente);
  }

  update(id: number, cliente: Partial<Cliente>) {
    return this.http.put<Cliente>(`${this.apiUrl}/${id}`, cliente);
  }

  delete(id: number) {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
