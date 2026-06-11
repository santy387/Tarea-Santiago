import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PersonaService, Persona, Prioridad } from '../persona';

@Component({
  selector: 'app-personas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './personas.html',
  styleUrl: './personas.scss',
})
export class Personas implements OnInit {
  private personaService = inject(PersonaService);
  
  personas: Persona[] = [];
  prioridades: Prioridad[] = [];
  
  // Model for the form
  personaForm: Persona = {
    Nombre: '',
    Apellido: '',
    Cedula: '',
    PrioridadId: undefined
  };
  
  isEditing = false;
  searchTerm = '';
  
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
  
  get filteredPersonas() {
    if (!this.searchTerm) return this.personas;
    const term = this.searchTerm.toLowerCase();
    return this.personas.filter(p => 
      p.Nombre.toLowerCase().includes(term) ||
      p.Apellido.toLowerCase().includes(term) ||
      p.Cedula.toLowerCase().includes(term)
    );
  }
  
  onSubmit() {
    if (this.isEditing && this.personaForm.Id) {
      this.personaService.updatePersona(this.personaForm.Id, this.personaForm).subscribe(() => {
        this.resetForm();
        this.loadPersonas();
      });
    } else {
      this.personaService.createPersona(this.personaForm).subscribe(() => {
        this.resetForm();
        this.loadPersonas();
      });
    }
  }
  
  editPersona(persona: Persona) {
    this.isEditing = true;
    this.personaForm = { ...persona };
  }
  
  deletePersona(id: number) {
    if (confirm('¿Está seguro de eliminar esta persona?')) {
      this.personaService.deletePersona(id).subscribe(() => {
        this.loadPersonas();
      });
    }
  }
  
  resetForm() {
    this.isEditing = false;
    this.personaForm = {
      Nombre: '',
      Apellido: '',
      Cedula: '',
      PrioridadId: undefined
    };
  }

  getPrioridadColor(nombre: string): string {
    switch (nombre?.toLowerCase()) {
      case 'alta': return 'badge-alta';
      case 'media': return 'badge-media';
      case 'normal': return 'badge-normal';
      default: return 'badge-normal';
    }
  }
}
