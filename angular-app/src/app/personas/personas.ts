import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PersonaService, Persona, Prioridad } from '../persona';

@Component({
  selector: 'app-personas',
  standalone: true,
  imports: [CommonModule, FormsModule], // Usamos formsModule para poder usar [(ngModel)]
  templateUrl: './personas.html',
  styleUrl: './personas.scss',
})
export class Personas implements OnInit {
  // Inyectamos el servicio que se conecta a nuestra API de Node.js
  private personaService = inject(PersonaService);
  
  // Variables para guardar los datos que vienen del backend
  personas: Persona[] = [];
  prioridades: Prioridad[] = [];
  
  // Modelo para capturar los datos del formulario (crear/editar)
  personaForm: Persona = {
    Nombre: '',
    Apellido: '',
    Cedula: '',
    PrioridadId: undefined
  };
  
  isEditing = false; // Bandera para saber si estamos editando o creando
  searchTerm = '';   // Texto de búsqueda para el filtro
  
  // -----------------------------------------------------------------------
  // PASO 1: CARGAR DATOS AL INICIO
  // ngOnInit se ejecuta apenas abre la página. Llamamos al backend para
  // traernos las prioridades (para el Select) y las personas (para la tabla).
  // -----------------------------------------------------------------------
  ngOnInit() {
    this.loadPrioridades();
    this.loadPersonas();
  }
  
  loadPersonas() {
    this.personaService.getPersonas().subscribe((data) => {
      this.personas = data;
    });
  }
  
  loadPrioridades() {
    this.personaService.getPrioridades().subscribe((data) => {
      this.prioridades = data;
    });
  }
  
  // -----------------------------------------------------------------------
  // PASO 2: FILTRO DE BÚSQUEDA
  // Esta función agarra lo que el usuario escribió en la barra de búsqueda
  // y filtra el arreglo de personas comparando el Nombre, Apellido o Cédula.
  // -----------------------------------------------------------------------
  get filteredPersonas() {
    if (!this.searchTerm) return this.personas; // Si no hay filtro, devuelve todos
    const term = this.searchTerm.toLowerCase();
    return this.personas.filter(p => 
      p.Nombre.toLowerCase().includes(term) ||
      p.Apellido.toLowerCase().includes(term) ||
      p.Cedula.toLowerCase().includes(term)
    );
  }
  
  // -----------------------------------------------------------------------
  // PASO 3: GUARDAR (CREAR O EDITAR)
  // Se ejecuta al hacer clic en el botón del formulario. 
  // Verifica si "isEditing" es verdadero para hacer un UPDATE, o si es falso
  // hace un CREATE. Al terminar, recarga la tabla.
  // -----------------------------------------------------------------------
  onSubmit() {
    if (this.isEditing && this.personaForm.Id) {
      // Petición PUT para editar
      this.personaService.updatePersona(this.personaForm.Id, this.personaForm).subscribe(() => {
        this.resetForm();
        this.loadPersonas();
      });
    } else {
      // Petición POST para crear
      this.personaService.createPersona(this.personaForm).subscribe(() => {
        this.resetForm();
        this.loadPersonas();
      });
    }
  }
  
  // -----------------------------------------------------------------------
  // PASO 4: PREPARAR EDICIÓN
  // Cuando hacen clic en el botón "Editar" en la tabla, copiamos los datos 
  // de esa fila al "personaForm" para que se llenen los inputs de arriba.
  // -----------------------------------------------------------------------
  editPersona(persona: Persona) {
    this.isEditing = true;
    this.personaForm = { ...persona };
  }
  
  // -----------------------------------------------------------------------
  // PASO 5: ELIMINAR PERSONA
  // Pide confirmación al usuario y llama al DELETE en el backend.
  // -----------------------------------------------------------------------
  deletePersona(id: number) {
    if (confirm('¿Está seguro de eliminar esta persona?')) {
      this.personaService.deletePersona(id).subscribe(() => {
        this.loadPersonas();
      });
    }
  }
  
  // Limpia el formulario para que quede en blanco
  resetForm() {
    this.isEditing = false;
    this.personaForm = {
      Nombre: '',
      Apellido: '',
      Cedula: '',
      PrioridadId: undefined
    };
  }

  // -----------------------------------------------------------------------
  // PASO 6: ETIQUETAS VISUALES DE PRIORIDAD (COLORES)
  // Devuelve la clase CSS correspondiente dependiendo del nombre de la prioridad.
  // Se usa en el HTML con [ngClass]="getPrioridadColor(...)"
  // -----------------------------------------------------------------------
  getPrioridadColor(nombre: string): string {
    switch (nombre?.toLowerCase()) {
      case 'alta': return 'badge-alta';     // Rojo
      case 'media': return 'badge-media';   // Amarillo
      case 'normal': return 'badge-normal'; // Verde
      default: return 'badge-normal';
    }
  }
}
