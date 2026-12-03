package com.expedientes.cita;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public final class CitaDtos {

    private CitaDtos() {
    }

    public record CitaRequest(
            @NotNull Long pacienteId,
            @NotNull Long medicoId,
            @NotNull LocalDateTime fechaHora,
            @NotNull @Min(10) @Max(240) Integer duracionMinutos,
            @Size(max = 255) String motivo) {
    }

    public record CambioEstadoRequest(@NotNull EstadoCita estado) {
    }

    public record CitaResponse(Long id, Long pacienteId, String pacienteNombre, Long medicoId, String medicoNombre,
                               LocalDateTime fechaHora, LocalDateTime fin, int duracionMinutos, String motivo,
                               EstadoCita estado) {

        public static CitaResponse from(Cita c) {
            return new CitaResponse(c.getId(), c.getPaciente().getId(), c.getPaciente().getNombreCompleto(),
                    c.getMedico().getId(), c.getMedico().getNombre(), c.getFechaHora(), c.getFin(),
                    c.getDuracionMinutos(), c.getMotivo(), c.getEstado());
        }
    }
}
