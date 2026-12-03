package com.expedientes.consulta;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ConsultaRepository extends JpaRepository<Consulta, Long> {

    @EntityGraph(attributePaths = "medico")
    List<Consulta> findByPacienteIdOrderByFechaDesc(Long pacienteId);

    @Override
    @EntityGraph(attributePaths = {"paciente", "medico"})
    Optional<Consulta> findById(Long id);

    long countByFechaBetween(LocalDateTime desde, LocalDateTime hasta);
}
