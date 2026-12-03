package com.expedientes.paciente;

import com.expedientes.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Historia clínica del paciente (antecedentes, alergias, etc.). Se crea junto con el paciente. */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "expedientes")
public class Expediente extends BaseEntity {

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "paciente_id", nullable = false, unique = true)
    private Paciente paciente;

    @Column(columnDefinition = "text")
    private String antecedentesHeredofamiliares;

    @Column(columnDefinition = "text")
    private String antecedentesPatologicos;

    @Column(columnDefinition = "text")
    private String antecedentesNoPatologicos;

    @Column(columnDefinition = "text")
    private String antecedentesGinecoObstetricos;

    @Column(columnDefinition = "text")
    private String alergias;

    @Column(columnDefinition = "text")
    private String medicamentosActuales;

    @Column(columnDefinition = "text")
    private String notas;

    public Expediente(Paciente paciente) {
        this.paciente = paciente;
    }
}
