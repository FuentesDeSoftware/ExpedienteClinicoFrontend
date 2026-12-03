package com.expedientes.cita;

import com.expedientes.cita.CitaDtos.CambioEstadoRequest;
import com.expedientes.cita.CitaDtos.CitaRequest;
import com.expedientes.cita.CitaDtos.CitaResponse;
import com.expedientes.common.Roles;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/citas")
@RequiredArgsConstructor
@PreAuthorize(Roles.TODOS)
public class CitaController {

    private final CitaService service;

    /** Citas entre {@code desde} y {@code hasta} (ambos inclusive); por defecto, las de hoy. */
    @GetMapping
    public List<CitaResponse> buscar(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta,
            @RequestParam(required = false) Long medicoId,
            @RequestParam(required = false) Long pacienteId) {
        LocalDate inicio = desde != null ? desde : LocalDate.now();
        LocalDate fin = hasta != null ? hasta : inicio;
        return service.buscar(inicio.atStartOfDay(), fin.plusDays(1).atStartOfDay(), medicoId, pacienteId).stream()
                .map(CitaResponse::from).toList();
    }

    @GetMapping("/{id}")
    public CitaResponse obtener(@PathVariable Long id) {
        return CitaResponse.from(service.obtener(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CitaResponse crear(@Valid @RequestBody CitaRequest req) {
        return CitaResponse.from(service.crear(req));
    }

    @PutMapping("/{id}")
    public CitaResponse actualizar(@PathVariable Long id, @Valid @RequestBody CitaRequest req) {
        return CitaResponse.from(service.actualizar(id, req));
    }

    @PatchMapping("/{id}/estado")
    public CitaResponse cambiarEstado(@PathVariable Long id, @Valid @RequestBody CambioEstadoRequest req) {
        return CitaResponse.from(service.cambiarEstado(id, req.estado()));
    }
}
