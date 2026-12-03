package com.expedientes.consulta;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public final class ConsultaDtos {

    private ConsultaDtos() {
    }

    /** {@code fecha} es opcional: si no se envía se usa la fecha y hora actual. */
    public record ConsultaRequest(
            LocalDateTime fecha,
            @NotBlank @Size(max = 255) String motivo,
            String padecimientoActual,
            @DecimalMin("0.5") @DecimalMax("400") Double peso,
            @DecimalMin("20") @DecimalMax("260") Double talla,
            @Pattern(regexp = "^$|^\\d{2,3}/\\d{2,3}$", message = "Formato esperado: 120/80") String presionArterial,
            @Min(20) @Max(250) Integer frecuenciaCardiaca,
            @Min(5) @Max(80) Integer frecuenciaRespiratoria,
            @DecimalMin("30") @DecimalMax("45") Double temperatura,
            @Min(50) @Max(100) Integer saturacionOxigeno,
            String exploracionFisica,
            @NotBlank String diagnostico,
            String tratamiento,
            String notas) {
    }

    public record ConsultaResponse(Long id, Long pacienteId, String pacienteNombre, Long medicoId, String medicoNombre,
                                   LocalDateTime fecha, String motivo, String padecimientoActual, Double peso,
                                   Double talla, Double imc, String presionArterial, Integer frecuenciaCardiaca,
                                   Integer frecuenciaRespiratoria, Double temperatura, Integer saturacionOxigeno,
                                   String exploracionFisica, String diagnostico, String tratamiento, String notas,
                                   Long recetaId) {

        public static ConsultaResponse from(Consulta c, Long recetaId) {
            return new ConsultaResponse(c.getId(), c.getPaciente().getId(), c.getPaciente().getNombreCompleto(),
                    c.getMedico().getId(), c.getMedico().getNombre(), c.getFecha(), c.getMotivo(),
                    c.getPadecimientoActual(), c.getPeso(), c.getTalla(), c.getImc(), c.getPresionArterial(),
                    c.getFrecuenciaCardiaca(), c.getFrecuenciaRespiratoria(), c.getTemperatura(),
                    c.getSaturacionOxigeno(), c.getExploracionFisica(), c.getDiagnostico(), c.getTratamiento(),
                    c.getNotas(), recetaId);
        }
    }
}
