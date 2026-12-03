package com.expedientes.consulta;

import com.expedientes.common.Roles;
import com.expedientes.consulta.ConsultaDtos.ConsultaRequest;
import com.expedientes.consulta.ConsultaDtos.ConsultaResponse;
import com.expedientes.receta.RecetaService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@PreAuthorize(Roles.CLINICO)
public class ConsultaController {

    private final ConsultaService service;
    private final RecetaService recetaService;

    @GetMapping("/pacientes/{pacienteId}/consultas")
    public List<ConsultaResponse> porPaciente(@PathVariable Long pacienteId) {
        return service.porPaciente(pacienteId).stream().map(this::toResponse).toList();
    }

    @PostMapping("/pacientes/{pacienteId}/consultas")
    @ResponseStatus(HttpStatus.CREATED)
    public ConsultaResponse crear(@PathVariable Long pacienteId, @Valid @RequestBody ConsultaRequest req) {
        return toResponse(service.crear(pacienteId, req));
    }

    @GetMapping("/consultas/{id}")
    public ConsultaResponse obtener(@PathVariable Long id) {
        return toResponse(service.obtener(id));
    }

    @PutMapping("/consultas/{id}")
    public ConsultaResponse actualizar(@PathVariable Long id, @Valid @RequestBody ConsultaRequest req) {
        return toResponse(service.actualizar(id, req));
    }

    private ConsultaResponse toResponse(Consulta c) {
        return ConsultaResponse.from(c, recetaService.idPorConsulta(c.getId()).orElse(null));
    }
}
