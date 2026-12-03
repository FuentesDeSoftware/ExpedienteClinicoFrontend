package com.expedientes.receta;

import com.expedientes.common.BaseEntity;
import com.expedientes.consulta.Consulta;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "recetas")
public class Receta extends BaseEntity {

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "consulta_id", nullable = false, unique = true)
    private Consulta consulta;

    @Column(nullable = false)
    private LocalDateTime fecha;

    @Column(columnDefinition = "text")
    private String indicacionesGenerales;

    @OneToMany(mappedBy = "receta", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id")
    private List<RecetaItem> items = new ArrayList<>();

    public void reemplazarItems(List<RecetaItem> nuevos) {
        items.clear();
        nuevos.forEach(i -> {
            i.setReceta(this);
            items.add(i);
        });
    }
}
