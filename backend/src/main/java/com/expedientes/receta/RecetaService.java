package com.expedientes.receta;

import com.expedientes.common.NotFoundException;
import com.expedientes.consulta.Consulta;
import com.expedientes.consulta.ConsultaService;
import com.expedientes.paciente.PacienteService;
import com.expedientes.receta.RecetaDtos.RecetaRequest;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class RecetaService {

    private final RecetaRepository repository;
    private final ConsultaService consultaService;
    private final PacienteService pacienteService;

    @Transactional(readOnly = true)
    public Receta obtener(Long id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Receta", id));
    }

    @Transactional(readOnly = true)
    public Receta porConsulta(Long consultaId) {
        consultaService.obtener(consultaId);
        return repository.findByConsultaId(consultaId)
                .orElseThrow(() -> new NotFoundException("Receta de la consulta", consultaId));
    }

    @Transactional(readOnly = true)
    public Optional<Long> idPorConsulta(Long consultaId) {
        return repository.findIdByConsultaId(consultaId);
    }

    @Transactional(readOnly = true)
    public List<Receta> porPaciente(Long pacienteId) {
        pacienteService.obtener(pacienteId);
        return repository.findByConsultaPacienteIdOrderByFechaDesc(pacienteId);
    }

    /** Crea la receta de la consulta o reemplaza la existente. */
    public Receta guardar(Long consultaId, RecetaRequest req) {
        Consulta consulta = consultaService.obtener(consultaId);
        Receta receta = repository.findByConsultaId(consultaId).orElseGet(() -> {
            Receta r = new Receta();
            r.setConsulta(consulta);
            r.setFecha(LocalDateTime.now());
            return r;
        });
        receta.setIndicacionesGenerales(req.indicacionesGenerales());
        receta.reemplazarItems(req.items().stream().map(dto -> {
            RecetaItem item = new RecetaItem();
            item.setMedicamento(dto.medicamento());
            item.setDosis(dto.dosis());
            item.setFrecuencia(dto.frecuencia());
            item.setDuracion(dto.duracion());
            item.setIndicaciones(dto.indicaciones());
            return item;
        }).toList());
        return repository.save(receta);
    }
}
