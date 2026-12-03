package com.expedientes.cita;

import com.expedientes.cita.CitaDtos.CitaRequest;
import com.expedientes.common.BusinessException;
import com.expedientes.common.NotFoundException;
import com.expedientes.paciente.PacienteService;
import com.expedientes.usuario.Rol;
import com.expedientes.usuario.Usuario;
import com.expedientes.usuario.UsuarioService;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class CitaService {

    /** Duración máxima de una cita; acota la búsqueda de citas que podrían traslaparse. */
    static final int DURACION_MAXIMA_MINUTOS = 240;
    private static final DateTimeFormatter HORA = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private final CitaRepository repository;
    private final PacienteService pacienteService;
    private final UsuarioService usuarioService;

    @Transactional(readOnly = true)
    public List<Cita> buscar(LocalDateTime desde, LocalDateTime hasta, Long medicoId, Long pacienteId) {
        return repository.buscar(desde, hasta, medicoId, pacienteId);
    }

    @Transactional(readOnly = true)
    public Cita obtener(Long id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Cita", id));
    }

    public Cita crear(CitaRequest req) {
        Cita cita = new Cita();
        aplicar(req, cita);
        return repository.save(cita);
    }

    public Cita actualizar(Long id, CitaRequest req) {
        Cita cita = obtener(id);
        if (cita.getEstado() == EstadoCita.ATENDIDA || cita.getEstado() == EstadoCita.CANCELADA) {
            throw new BusinessException("No se puede modificar una cita " + cita.getEstado().name().toLowerCase());
        }
        aplicar(req, cita);
        return cita;
    }

    public Cita cambiarEstado(Long id, EstadoCita estado) {
        Cita cita = obtener(id);
        if (cita.getEstado() == EstadoCita.CANCELADA && estado != EstadoCita.CANCELADA) {
            // Reactivar una cita cancelada: su horario podría estar ocupado ya
            validarDisponibilidad(cita.getMedico().getId(), cita.getFechaHora(), cita.getDuracionMinutos(), cita.getId());
        }
        cita.setEstado(estado);
        return cita;
    }

    private void aplicar(CitaRequest req, Cita cita) {
        Usuario medico = usuarioService.obtener(req.medicoId());
        if (medico.getRol() != Rol.MEDICO || !medico.isActivo()) {
            throw new BusinessException("El usuario seleccionado no es un médico activo");
        }
        validarDisponibilidad(medico.getId(), req.fechaHora(), req.duracionMinutos(), cita.getId());
        cita.setPaciente(pacienteService.obtener(req.pacienteId()));
        cita.setMedico(medico);
        cita.setFechaHora(req.fechaHora());
        cita.setDuracionMinutos(req.duracionMinutos());
        cita.setMotivo(req.motivo());
    }

    /** Lanza BusinessException si el médico ya tiene una cita activa que se traslapa con el horario pedido. */
    void validarDisponibilidad(Long medicoId, LocalDateTime inicio, int duracionMinutos, Long citaIdExcluida) {
        LocalDateTime fin = inicio.plusMinutes(duracionMinutos);
        repository.activasDelMedicoEntre(medicoId, inicio.minusMinutes(DURACION_MAXIMA_MINUTOS), fin).stream()
                .filter(c -> !c.getId().equals(citaIdExcluida))
                .filter(c -> c.seTraslapaCon(inicio, fin))
                .findFirst()
                .ifPresent(c -> {
                    throw new BusinessException("El médico ya tiene una cita de " + HORA.format(c.getFechaHora())
                            + " a " + c.getFin().toLocalTime() + " que se traslapa con ese horario");
                });
    }
}
