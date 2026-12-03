package com.expedientes.paciente;

import com.expedientes.common.PageResponse;
import com.expedientes.common.Roles;
import com.expedientes.paciente.PacienteDtos.ExpedienteRequest;
import com.expedientes.paciente.PacienteDtos.ExpedienteResponse;
import com.expedientes.paciente.PacienteDtos.PacienteRequest;
import com.expedientes.paciente.PacienteDtos.PacienteResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pacientes")
@RequiredArgsConstructor
@PreAuthorize(Roles.TODOS)
public class PacienteController {

    private final PacienteService service;

    @GetMapping
    public PageResponse<PacienteResponse> buscar(@RequestParam(required = false) String q,
                                                 @RequestParam(defaultValue = "0") int page,
                                                 @RequestParam(defaultValue = "20") int size) {
        var pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, 100),
                Sort.by("apellidos").and(Sort.by("nombre")));
        return PageResponse.of(service.buscar(q, pageable), PacienteResponse::from);
    }

    @GetMapping("/{id}")
    public PacienteResponse obtener(@PathVariable Long id) {
        return PacienteResponse.from(service.obtener(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PacienteResponse crear(@Valid @RequestBody PacienteRequest req) {
        return PacienteResponse.from(service.crear(req));
    }

    @PutMapping("/{id}")
    public PacienteResponse actualizar(@PathVariable Long id, @Valid @RequestBody PacienteRequest req) {
        return PacienteResponse.from(service.actualizar(id, req));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize(Roles.ADMIN)
    public void desactivar(@PathVariable Long id) {
        service.desactivar(id);
    }

    @GetMapping("/{id}/expediente")
    @PreAuthorize(Roles.CLINICO)
    public ExpedienteResponse expediente(@PathVariable Long id) {
        return ExpedienteResponse.from(service.expediente(id));
    }

    @PutMapping("/{id}/expediente")
    @PreAuthorize(Roles.CLINICO)
    public ExpedienteResponse actualizarExpediente(@PathVariable Long id, @Valid @RequestBody ExpedienteRequest req) {
        return ExpedienteResponse.from(service.actualizarExpediente(id, req));
    }
}
