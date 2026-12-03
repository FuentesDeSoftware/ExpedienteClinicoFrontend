package com.expedientes.paciente;

import com.expedientes.common.BusinessException;
import com.expedientes.common.NotFoundException;
import com.expedientes.paciente.PacienteDtos.ExpedienteRequest;
import com.expedientes.paciente.PacienteDtos.PacienteRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class PacienteService {

    private final PacienteRepository pacienteRepository;
    private final ExpedienteRepository expedienteRepository;

    @Transactional(readOnly = true)
    public Page<Paciente> buscar(String q, Pageable pageable) {
        String filtro = q == null ? "" : q.trim();
        return pacienteRepository.buscar(filtro, pageable);
    }

    @Transactional(readOnly = true)
    public Paciente obtener(Long id) {
        return pacienteRepository.findById(id)
                .filter(Paciente::isActivo)
                .orElseThrow(() -> new NotFoundException("Paciente", id));
    }

    public Paciente crear(PacienteRequest req) {
        String curp = normalizarCurp(req.curp());
        if (curp != null && pacienteRepository.existsByCurpIgnoreCase(curp)) {
            throw new BusinessException("Ya existe un paciente con esa CURP");
        }
        Paciente p = new Paciente();
        copiar(req, p);
        p.setCurp(curp);
        pacienteRepository.save(p);
        expedienteRepository.save(new Expediente(p));
        return p;
    }

    public Paciente actualizar(Long id, PacienteRequest req) {
        Paciente p = obtener(id);
        String curp = normalizarCurp(req.curp());
        if (curp != null && pacienteRepository.existsByCurpIgnoreCaseAndIdNot(curp, id)) {
            throw new BusinessException("Ya existe un paciente con esa CURP");
        }
        copiar(req, p);
        p.setCurp(curp);
        return p;
    }

    /** Baja lógica: los expedientes clínicos no deben borrarse físicamente. */
    public void desactivar(Long id) {
        obtener(id).setActivo(false);
    }

    @Transactional(readOnly = true)
    public Expediente expediente(Long pacienteId) {
        obtener(pacienteId);
        return expedienteRepository.findByPacienteId(pacienteId)
                .orElseThrow(() -> new NotFoundException("Expediente del paciente", pacienteId));
    }

    public Expediente actualizarExpediente(Long pacienteId, ExpedienteRequest req) {
        Paciente paciente = obtener(pacienteId);
        Expediente e = expedienteRepository.findByPacienteId(pacienteId)
                .orElseGet(() -> expedienteRepository.save(new Expediente(paciente)));
        e.setAntecedentesHeredofamiliares(req.antecedentesHeredofamiliares());
        e.setAntecedentesPatologicos(req.antecedentesPatologicos());
        e.setAntecedentesNoPatologicos(req.antecedentesNoPatologicos());
        e.setAntecedentesGinecoObstetricos(req.antecedentesGinecoObstetricos());
        e.setAlergias(req.alergias());
        e.setMedicamentosActuales(req.medicamentosActuales());
        e.setNotas(req.notas());
        expedienteRepository.flush();
        return e;
    }

    private void copiar(PacienteRequest req, Paciente p) {
        p.setNombre(req.nombre().trim());
        p.setApellidos(req.apellidos().trim());
        p.setFechaNacimiento(req.fechaNacimiento());
        p.setSexo(req.sexo());
        p.setTipoSangre(vacioANull(req.tipoSangre()));
        p.setTelefono(vacioANull(req.telefono()));
        p.setEmail(vacioANull(req.email()));
        p.setDireccion(vacioANull(req.direccion()));
        p.setContactoEmergenciaNombre(vacioANull(req.contactoEmergenciaNombre()));
        p.setContactoEmergenciaTelefono(vacioANull(req.contactoEmergenciaTelefono()));
    }

    private static String normalizarCurp(String curp) {
        String c = vacioANull(curp);
        return c == null ? null : c.toUpperCase();
    }

    private static String vacioANull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }
}
