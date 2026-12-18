package cl.sonidovivo.productos.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;

import cl.sonidovivo.productos.model.Producto;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select p from Producto p where p.id in :ids order by p.id")
	List<Producto> bloquearPorIds(@Param("ids") Collection<Long> ids);

	List<Producto> findByActivoTrueOrderByIdAsc();

	boolean existsByNombreIgnoreCase(String nombre);

	boolean existsByNombreIgnoreCaseAndIdNot(String nombre, Long id);

	boolean existsByCodigoIgnoreCase(String codigo);

	boolean existsByCodigoIgnoreCaseAndIdNot(String codigo, Long id);

	Optional<Producto> findByCodigo(String codigo);

}
