package com.expedientes.cita;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CitaRepository extends JpaRepository<Cita, Long> {

    @Query("""
            SELECT c FROM Cita c JOIN FETCH c.paciente JOIN FETCH c.medico
            WHERE c.fechaHora >= :desde AND c.fechaHora < :hasta
              AND (:medicoId IS NULL OR c.medico.id = :medicoId)
              AND (:pacienteId IS NULL OR c.paciente.id = :pacienteId)
            ORDER BY c.fechaHora
            """)
    List<Cita> buscar(@Param("desde") LocalDateTime desde, @Param("hasta") LocalDateTime hasta,
                      @Param("medicoId") Long medicoId, @Param("pacienteId") Long pacienteId);

    /** Citas activas del médico que empiezan en la ventana dada (para detectar choques de horario). */
    @Query("""
            SELECT c FROM Cita c
            WHERE c.medico.id = :medicoId
              AND c.estado <> com.expedientes.cita.EstadoCita.CANCELADA
              AND c.fechaHora >= :desde AND c.fechaHora < :hasta
            """)
    List<Cita> activasDelMedicoEntre(@Param("medicoId") Long medicoId, @Param("desde") LocalDateTime desde,
                                     @Param("hasta") LocalDateTime hasta);

    @Override
    @EntityGraph(attributePaths = {"paciente", "medico"})
    Optional<Cita> findById(Long id);
}
