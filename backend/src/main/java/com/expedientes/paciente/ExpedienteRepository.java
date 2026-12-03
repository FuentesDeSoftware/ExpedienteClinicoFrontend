package com.expedientes.paciente;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExpedienteRepository extends JpaRepository<Expediente, Long> {

    Optional<Expediente> findByPacienteId(Long pacienteId);
}
