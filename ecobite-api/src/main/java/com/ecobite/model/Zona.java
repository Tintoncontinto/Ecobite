package com.ecobite.model;

public class Zona {
    private Integer idZona;
    private String nombre;
    private String localidad;

    public Zona() {}

    public Zona(Integer idZona, String nombre, String localidad) {
        this.idZona = idZona;
        this.nombre = nombre;
        this.localidad = localidad;
    }

    public Integer getIdZona() { return idZona; }
    public void setIdZona(Integer idZona) { this.idZona = idZona; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getLocalidad() { return localidad; }
    public void setLocalidad(String localidad) { this.localidad = localidad; }
}
