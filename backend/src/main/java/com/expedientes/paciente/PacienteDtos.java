package com.expedientes.paciente;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalDateTime;

public final class PacienteDtos {

    private PacienteDtos() {
    }

    public record PacienteRequest(
            @NotBlank @Size(max = 100) String nombre,
            @NotBlank @Size(max = 150) String apellidos,
            @Pattern(regexp = "^$|^[A-Za-z]{4}\\d{6}[HMXhmx][A-Za-z]{5}[A-Za-z0-9]\\d$", message = "CURP inválida")
            String curp,
            @NotNull @Past LocalDate fechaNacimiento,
            @NotNull Sexo sexo,
            @Pattern(regexp = "^$|^(A|B|AB|O)[+-]$", message = "Tipo de sangre inválido (ej. O+)") String tipoSangre,
            @Size(max = 20) String telefono,
            @Email @Size(max = 150) String email,
            @Size(max = 255) String direccion,
            @Size(max = 150) String contactoEmergenciaNombre,
            @Size(max = 20) String contactoEmergenciaTelefono) {
    }

    public record PacienteResponse(Long id, String nombre, String apellidos, String nombreCompleto, String curp,
                                   LocalDate fechaNacimiento, int edad, Sexo sexo, String tipoSangre, String telefono,
                                   String email, String direccion, String contactoEmergenciaNombre,
                                   String contactoEmergenciaTelefono, LocalDateTime createdAt) {

        public static PacienteResponse from(Paciente p) {
            return new PacienteResponse(p.getId(), p.getNombre(), p.getApellidos(), p.getNombreCompleto(), p.getCurp(),
                    p.getFechaNacimiento(), p.getEdad(), p.getSexo(), p.getTipoSangre(), p.getTelefono(), p.getEmail(),
                    p.getDireccion(), p.getContactoEmergenciaNombre(), p.getContactoEmergenciaTelefono(),
                    p.getCreatedAt());
        }
    }

    public record ExpedienteRequest(
            String antecedentesHeredofamiliares,
            String antecedentesPatologicos,
            String antecedentesNoPatologicos,
            String antecedentesGinecoObstetricos,
            String alergias,
            String medicamentosActuales,
            String notas) {
    }

    public record ExpedienteResponse(Long id, Long pacienteId, String antecedentesHeredofamiliares,
                                     String antecedentesPatologicos, String antecedentesNoPatologicos,
                                     String antecedentesGinecoObstetricos, String alergias,
                                     String medicamentosActuales, String notas, LocalDateTime updatedAt) {

        public static ExpedienteResponse from(Expediente e) {
            return new ExpedienteResponse(e.getId(), e.getPaciente().getId(), e.getAntecedentesHeredofamiliares(),
                    e.getAntecedentesPatologicos(), e.getAntecedentesNoPatologicos(),
                    e.getAntecedentesGinecoObstetricos(), e.getAlergias(), e.getMedicamentosActuales(), e.getNotas(),
                    e.getUpdatedAt());
        }
    }
}
