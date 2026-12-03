package com.expedientes.receta;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;

public final class RecetaDtos {

    private RecetaDtos() {
    }

    public record RecetaItemDto(
            @NotBlank @Size(max = 200) String medicamento,
            @NotBlank @Size(max = 100) String dosis,
            @NotBlank @Size(max = 100) String frecuencia,
            @Size(max = 100) String duracion,
            @Size(max = 255) String indicaciones) {

        static RecetaItemDto from(RecetaItem i) {
            return new RecetaItemDto(i.getMedicamento(), i.getDosis(), i.getFrecuencia(), i.getDuracion(),
                    i.getIndicaciones());
        }
    }

    public record RecetaRequest(@NotEmpty @Valid List<RecetaItemDto> items, String indicacionesGenerales) {
    }

    public record RecetaResponse(Long id, Long consultaId, LocalDateTime fecha, String medicoNombre,
                                 String diagnostico, String indicacionesGenerales, List<RecetaItemDto> items) {

        public static RecetaResponse from(Receta r) {
            return new RecetaResponse(r.getId(), r.getConsulta().getId(), r.getFecha(),
                    r.getConsulta().getMedico().getNombre(), r.getConsulta().getDiagnostico(),
                    r.getIndicacionesGenerales(), r.getItems().stream().map(RecetaItemDto::from).toList());
        }
    }
}
