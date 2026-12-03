package com.expedientes.paciente;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PacienteRepository extends JpaRepository<Paciente, Long> {

    @Query("""
            SELECT p FROM Paciente p
            WHERE p.activo = true
              AND (:q = ''
                   OR lower(concat(p.nombre, ' ', p.apellidos)) LIKE lower(concat('%', :q, '%'))
                   OR lower(p.curp) LIKE lower(concat('%', :q, '%')))
            """)
    Page<Paciente> buscar(@Param("q") String q, Pageable pageable);

    boolean existsByCurpIgnoreCase(String curp);

    boolean existsByCurpIgnoreCaseAndIdNot(String curp, Long id);

    long countByActivoTrue();
}
