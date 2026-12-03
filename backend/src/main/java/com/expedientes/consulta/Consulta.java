package com.expedientes.consulta;

import com.expedientes.common.BaseEntity;
import com.expedientes.paciente.Paciente;
import com.expedientes.usuario.Usuario;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Nota médica de una consulta, con signos vitales, diagnóstico y tratamiento. */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "consultas")
public class Consulta extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "paciente_id", nullable = false)
    private Paciente paciente;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "medico_id", nullable = false)
    private Usuario medico;

    @Column(nullable = false)
    private LocalDateTime fecha;

    @Column(nullable = false)
    private String motivo;

    @Column(columnDefinition = "text")
    private String padecimientoActual;

    // Signos vitales
    private Double peso;
    private Double talla;
    @Column(length = 10)
    private String presionArterial;
    private Integer frecuenciaCardiaca;
    private Integer frecuenciaRespiratoria;
    private Double temperatura;
    private Integer saturacionOxigeno;

    @Column(columnDefinition = "text")
    private String exploracionFisica;

    @Column(nullable = false, columnDefinition = "text")
    private String diagnostico;

    @Column(columnDefinition = "text")
    private String tratamiento;

    @Column(columnDefinition = "text")
    private String notas;

    /** Índice de masa corporal (peso en kg, talla en cm). */
    public Double getImc() {
        if (peso == null || talla == null || talla <= 0) {
            return null;
        }
        double metros = talla / 100.0;
        return Math.round(peso / (metros * metros) * 10) / 10.0;
    }
}
