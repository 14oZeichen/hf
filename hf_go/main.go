// Copyright (c) 2026 Heiko Fürstmann
// Created on 04.12.2026
//
// hf_go - small command line tool (Go version of hf)

package main

import (
	"fmt"
	"os"
	"os/exec"
	"strings"
)

const version = "0.0.2"

func printHelp() {
	fmt.Println(`hf_go - command line tool

Usage:
  hf_go             Shows the local IP address
  hf_go --help      Shows this help
  hf_go --Version   Shows the program version`)
}

// Determine the interface of the default gateway, fallback: en0
func defaultInterface() string {
	out, err := exec.Command("route", "-n", "get", "default").Output()
	if err == nil {
		for _, line := range strings.Split(string(out), "\n") {
			if rest, ok := strings.CutPrefix(line, "interface:"); ok {
				if iface := strings.TrimSpace(rest); iface != "" {
					return iface
				}
			}
		}
	}
	return "en0"
}

func printIP() error {
	iface := defaultInterface()

	out, err := exec.Command("ipconfig", "getifaddr", iface).Output()
	if err != nil {
		return fmt.Errorf("hf_go: no IP address found (interface: %s)", iface)
	}
	ip := strings.TrimSpace(string(out))
	if ip == "" {
		return fmt.Errorf("hf_go: no IP address found (interface: %s)", iface)
	}
	fmt.Println(ip)
	return nil
}

func main() {
	if len(os.Args) > 1 {
		switch os.Args[1] {
		case "--help":
			printHelp()
		case "--Version":
			fmt.Println(version)
		default:
			fmt.Fprintf(os.Stderr, "hf_go: unknown option: %s\n", os.Args[1])
			fmt.Fprintln(os.Stderr, "Use --help to display the help.")
			os.Exit(1)
		}
		return
	}
	if err := printIP(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
