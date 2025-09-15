package com.proyectodw.codificaConGuali.model;

import java.util.List;

public class Pista {
    private String name;
    private List<int[]> path;

    public Pista() {}
    public Pista(String name, List<int[]> path) {
        this.name = name;
        this.path = path;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public List<int[]> getPath() { return path; }
    public void setPath(List<int[]> path) { this.path = path; }
}