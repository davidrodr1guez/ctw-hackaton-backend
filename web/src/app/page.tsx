export default function HomePage() {
  return (
    <div>
      <p className="eyebrow">Kits de aseo y alimentación</p>
      <h1>Una foto por unidad. Un rastro que se puede comprobar.</h1>
      <p className="lede">
        Declara lo que donas, fotografía cada paquete y confirma. La sugerencia del
        modelo no es un hecho: el hecho nace cuando tú lo aceptas.
      </p>
      <div className="row">
        <a className="btn" href="/login">
          Entrar
        </a>
        <a className="btn ghost" href="/donar/nueva">
          Donar
        </a>
      </div>
    </div>
  );
}
