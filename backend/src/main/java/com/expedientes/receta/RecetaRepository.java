package com.expedientes.receta;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface RecetaRepository extends JpaRepository<Receta, Long> {

    @EntityGraph(attributePaths = {"items", "consulta", "consulta.medico"})
    Optional<Receta> findByConsultaId(Long consultaId);

    @Query("SELECT r.id FROM Receta r WHERE r.consulta.id = :consultaId")
    Optional<Long> findIdByConsultaId(Long consultaId);

    @EntityGraph(attributePaths = {"items", "consulta", "consulta.medico"})
    List<Receta> findByConsultaPacienteIdOrderByFechaDesc(Long pacienteId);

    @Override
    @EntityGraph(attributePaths = {"items", "consulta", "consulta.medico", "consulta.paciente"})
    Optional<Receta> findById(Long id);
}
