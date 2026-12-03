// Tipos que reflejan los DTOs del backend Spring Boot

export type Rol = "ADMIN" | "MEDICO" | "RECEPCION";
export type Sexo = "FEMENINO" | "MASCULINO" | "OTRO";
export type EstadoCita = "PROGRAMADA" | "CONFIRMADA" | "ATENDIDA" | "CANCELADA";

export interface Usuario {
  id: number;
  username: string;
  nombre: string;
  rol: Rol;
  cedulaProfesional: string | null;
  especialidad: string | null;
  activo: boolean;
}

export interface Medico {
  id: number;
  nombre: string;
  especialidad: string | null;
}

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Paciente {
  id: number;
  nombre: string;
  apellidos: string;
  nombreCompleto: string;
  curp: string | null;
  fechaNacimiento: string;
  edad: number;
  sexo: Sexo;
  tipoSangre: string | null;
  telefono: string | null;
  email: string | null;
  direccion: string | null;
  contactoEmergenciaNombre: string | null;
  contactoEmergenciaTelefono: string | null;
  createdAt: string;
}

export interface Expediente {
  id: number;
  pacienteId: number;
  antecedentesHeredofamiliares: string | null;
  antecedentesPatologicos: string | null;
  antecedentesNoPatologicos: string | null;
  antecedentesGinecoObstetricos: string | null;
  alergias: string | null;
  medicamentosActuales: string | null;
  notas: string | null;
  updatedAt: string | null;
}

export interface Consulta {
  id: number;
  pacienteId: number;
  pacienteNombre: string;
  medicoId: number;
  medicoNombre: string;
  fecha: string;
  motivo: string;
  padecimientoActual: string | null;
  peso: number | null;
  talla: number | null;
  imc: number | null;
  presionArterial: string | null;
  frecuenciaCardiaca: number | null;
  frecuenciaRespiratoria: number | null;
  temperatura: number | null;
  saturacionOxigeno: number | null;
  exploracionFisica: string | null;
  diagnostico: string;
  tratamiento: string | null;
  notas: string | null;
  recetaId: number | null;
}

export interface RecetaItem {
  medicamento: string;
  dosis: string;
  frecuencia: string;
  duracion: string | null;
  indicaciones: string | null;
}

export interface Receta {
  id: number;
  consultaId: number;
  fecha: string;
  medicoNombre: string;
  diagnostico: string;
  indicacionesGenerales: string | null;
  items: RecetaItem[];
}

export interface Cita {
  id: number;
  pacienteId: number;
  pacienteNombre: string;
  medicoId: number;
  medicoNombre: string;
  fechaHora: string;
  fin: string;
  duracionMinutos: number;
  motivo: string | null;
  estado: EstadoCita;
}
