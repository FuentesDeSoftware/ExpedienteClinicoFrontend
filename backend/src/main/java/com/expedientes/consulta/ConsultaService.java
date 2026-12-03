package com.expedientes.consulta;

import com.expedientes.auth.CurrentUser;
import com.expedientes.common.NotFoundException;
import com.expedientes.consulta.ConsultaDtos.ConsultaRequest;
import com.expedientes.paciente.PacienteService;
import com.expedientes.usuario.Rol;
import com.expedientes.usuario.Usuario;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class ConsultaService {

    private final ConsultaRepository repository;
    private final PacienteService pacienteService;
    private final CurrentUser currentUser;

    @Transactional(readOnly = true)
    public List<Consulta> porPaciente(Long pacienteId) {
        pacienteService.obtener(pacienteId);
        return repository.findByPacienteIdOrderByFechaDesc(pacienteId);
    }

    @Transactional(readOnly = true)
    public Consulta obtener(Long id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Consulta", id));
    }

    /** La consulta queda a nombre del usuario autenticado. */
    public Consulta crear(Long pacienteId, ConsultaRequest req) {
        Consulta c = new Consulta();
        c.setPaciente(pacienteService.obtener(pacienteId));
        c.setMedico(currentUser.get());
        copiar(req, c);
        if (c.getFecha() == null) {
            c.setFecha(LocalDateTime.now());
        }
        return repository.save(c);
    }

    /** Solo el médico que la registró (o un administrador) puede modificar la nota. */
    public Consulta actualizar(Long id, ConsultaRequest req) {
        Consulta c = obtener(id);
        Usuario actual = currentUser.get();
        if (actual.getRol() != Rol.ADMIN && !c.getMedico().getId().equals(actual.getId())) {
            throw new AccessDeniedException("Solo el médico que registró la consulta puede modificarla");
        }
        LocalDateTime fechaOriginal = c.getFecha();
        copiar(req, c);
        if (c.getFecha() == null) {
            c.setFecha(fechaOriginal);
        }
        return c;
    }

    private void copiar(ConsultaRequest req, Consulta c) {
        c.setFecha(req.fecha());
        c.setMotivo(req.motivo());
        c.setPadecimientoActual(req.padecimientoActual());
        c.setPeso(req.peso());
        c.setTalla(req.talla());
        c.setPresionArterial(req.presionArterial() == null || req.presionArterial().isBlank() ? null : req.presionArterial());
        c.setFrecuenciaCardiaca(req.frecuenciaCardiaca());
        c.setFrecuenciaRespiratoria(req.frecuenciaRespiratoria());
        c.setTemperatura(req.temperatura());
        c.setSaturacionOxigeno(req.saturacionOxigeno());
        c.setExploracionFisica(req.exploracionFisica());
        c.setDiagnostico(req.diagnostico());
        c.setTratamiento(req.tratamiento());
        c.setNotas(req.notas());
    }
}
