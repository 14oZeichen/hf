// Copyright (c) 2026 Heiko Fürstmann
// Created on 04.12.2026
//
// hf_rust - small command line tool (Rust version of hf)

use std::process::Command;

const VERSION: &str = "0.0.2";

fn print_help() {
    println!(
        "hf_rust - command line tool\n\nUsage:\n  hf_rust             Shows the local IP address\n  hf_rust --help      Shows this help\n  hf_rust --Version   Shows the program version"
    );
}

// Determine the interface of the default gateway, fallback: en0
fn default_interface() -> String {
    let output = Command::new("route")
        .arg("-n")
        .arg("get")
        .arg("default")
        .output();

    if let Ok(output) = output {
        let stdout = String::from_utf8_lossy(&output.stdout);
        for line in stdout.lines() {
            if let Some(rest) = line.strip_prefix("interface:") {
                return rest.trim().to_string();
            }
        }
    }
    "en0".to_string()
}

fn print_ip() -> Result<(), String> {
    let iface = default_interface();

    let output = Command::new("ipconfig")
        .arg("getifaddr")
        .arg(&iface)
        .output()
        .map_err(|e| format!("hf_rust: could not run ipconfig: {e}"))?;

    let ip = String::from_utf8_lossy(&output.stdout).trim().to_string();

    if ip.is_empty() {
        return Err(format!("hf_rust: no IP address found (interface: {iface})"));
    }
    println!("{ip}");
    Ok(())
}

fn main() {
    let arg = std::env::args().nth(1);

    match arg.as_deref() {
        Some("--help") => print_help(),
        Some("--Version") => println!("{VERSION}"),
        None => {
            if let Err(msg) = print_ip() {
                eprintln!("{msg}");
                std::process::exit(1);
            }
        }
        Some(other) => {
            eprintln!("hf_rust: unknown option: {other}");
            eprintln!("Use --help to display the help.");
            std::process::exit(1);
        }
    }
}
