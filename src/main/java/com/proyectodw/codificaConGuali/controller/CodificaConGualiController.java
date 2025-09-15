package com.proyectodw.codificaConGuali.controller;

import com.proyectodw.codificaConGuali.model.Pista;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.servlet.ModelAndView;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Controller
public class CodificaConGualiController {
    private List<Pista> pistas = new ArrayList<>();

    public CodificaConGualiController() {
 
        List<int[]> path1 = new ArrayList<>();
path1.add(new int[]{4, 0});
path1.add(new int[]{4, 1});
path1.add(new int[]{4, 2});
path1.add(new int[]{4, 3});
path1.add(new int[]{4, 4});
path1.add(new int[]{3, 4});
path1.add(new int[]{2, 4});
path1.add(new int[]{1, 4});
path1.add(new int[]{0, 4});
this.pistas.add(new Pista("TrazaU", path1));

        List<int[]> path2 = new ArrayList<>();
        path2.add(new int[]{4, 0});
        path2.add(new int[]{3, 0});
        path2.add(new int[]{2, 0});
        path2.add(new int[]{2, 1});
        path2.add(new int[]{2, 2});
        this.pistas.add(new Pista("TrazaL", path2));

        List<int[]> path3 = new ArrayList<>();
path3.add(new int[]{4, 0});
path3.add(new int[]{4, 1});
path3.add(new int[]{3, 1});
path3.add(new int[]{3, 2});
path3.add(new int[]{2, 2});
path3.add(new int[]{2, 3});
path3.add(new int[]{1, 3});
path3.add(new int[]{1, 4});
this.pistas.add(new Pista("TrazaZigZag", path3));
    }

    @GetMapping("/")
    public ModelAndView index() {
        Random rand = new Random();
        Pista randomTrack = pistas.get(rand.nextInt(pistas.size()));
        ModelAndView modelAndView = new ModelAndView("index");
        modelAndView.addObject("track", randomTrack);
        String jsonPath = "[";
        for (int i = 0; i < randomTrack.getPath().size(); i++) {
            int[] pos = randomTrack.getPath().get(i);
            jsonPath += "[" + pos[0] + "," + pos[1] + "]";
            if (i < randomTrack.getPath().size() - 1) jsonPath += ",";
        }
        jsonPath += "]";
        modelAndView.addObject("trackPathJson", jsonPath);
        return modelAndView;
    }

    @PostMapping("/save")
    @ResponseBody
    public String saveTrack(@RequestBody Pista track) {
        pistas.add(track);
        return "Pista guardada: " + track.getName();
    }
}