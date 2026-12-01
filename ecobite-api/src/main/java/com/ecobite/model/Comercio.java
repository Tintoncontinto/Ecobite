package com.ecobite.model;

import java.time.LocalTime;

public class Comercio {
    private Integer idComercio;
    private Integer idUsuario;
    private Integer idZona;
    private Integer idCategoria;
    private String nit;
    private String razonSocial;
    private String direccion;
    private String telefono;
    private LocalTime horaCierre;
    private Boolean verificado;

    public Comercio() {}

    public Comercio(Integer idComercio, Integer idUsuario, Integer idZona, Integer idCategoria,
                    String nit, String razonSocial, String direccion, String telefono,
                    LocalTime horaCierre, Boolean verificado) {
        this.idComercio = idComercio;
        this.idUsuario = idUsuario;
        this.idZona = idZona;
        this.idCategoria = idCategoria;
        this.nit = nit;
        this.razonSocial = razonSocial;
        this.direccion = direccion;
        this.telefono = telefono;
        this.horaCierre = horaCierre;
        this.verificado = verificado;
    }

    public Integer getIdComercio() { return idComercio; }
    public void setIdComercio(Integer idComercio) { this.idComercio = idComercio; }
    public Integer getIdUsuario() { return idUsuario; }
    public void setIdUsuario(Integer idUsuario) { this.idUsuario = idUsuario; }
    public Integer getIdZona() { return idZona; }
    public void setIdZona(Integer idZona) { this.idZona = idZona; }
    public Integer getIdCategoria() { return idCategoria; }
    public void setIdCategoria(Integer idCategoria) { this.idCategoria = idCategoria; }
    public String getNit() { return nit; }
    public void setNit(String nit) { this.nit = nit; }
    public String getRazonSocial() { return razonSocial; }
    public void setRazonSocial(String razonSocial) { this.razonSocial = razonSocial; }
    public String getDireccion() { return direccion; }
    public void setDireccion(String direccion) { this.direccion = direccion; }
    public String getTelefono() { return telefono; }
    public void setTelefono(String telefono) { this.telefono = telefono; }
    public LocalTime getHoraCierre() { return horaCierre; }
    public void setHoraCierre(LocalTime horaCierre) { this.horaCierre = horaCierre; }
    public Boolean getVerificado() { return verificado; }
    public void setVerificado(Boolean verificado) { this.verificado = verificado; }
}