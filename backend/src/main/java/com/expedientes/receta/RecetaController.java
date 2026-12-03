package com.expedientes.receta;

import com.expedientes.common.Roles;
import com.expedientes.receta.RecetaDtos.RecetaRequest;
import com.expedientes.receta.RecetaDtos.RecetaResponse;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@PreAuthorize(Roles.CLINICO)
public class RecetaController {

    private final RecetaService service;
    private final RecetaPdfService pdfService;

    @GetMapping("/consultas/{consultaId}/receta")
    public RecetaResponse porConsulta(@PathVariable Long consultaId) {
        return RecetaResponse.from(service.porConsulta(consultaId));
    }

    /** Crea o reemplaza la receta de la consulta. */
    @PutMapping("/consultas/{consultaId}/receta")
    public RecetaResponse guardar(@PathVariable Long consultaId, @Valid @RequestBody RecetaRequest req) {
        return RecetaResponse.from(service.guardar(consultaId, req));
    }

    @GetMapping("/pacientes/{pacienteId}/recetas")
    public List<RecetaResponse> porPaciente(@PathVariable Long pacienteId) {
        return service.porPaciente(pacienteId).stream().map(RecetaResponse::from).toList();
    }

    @GetMapping("/recetas/{id}")
    public RecetaResponse obtener(@PathVariable Long id) {
        return RecetaResponse.from(service.obtener(id));
    }

    @GetMapping(value = "/recetas/{id}/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> pdf(@PathVariable Long id) {
        byte[] pdf = pdfService.generar(service.obtener(id));
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.inline().filename("receta-" + id + ".pdf").build().toString())
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}
