# HeatFlow Simulator

A cross-flow heat exchanger simulator website.

Inputs (sliders):

- Hot inlet temperature (60-120°C)

- Cold inlet temperature (10-30°C)  

- NTU (0.5-5.0)

- Capacity ratio C_ratio (0.2-1.0)

- C_min (10-200 W/K) - the smaller heat capacity rate

Formula: effectiveness ε = 1 - exp(-NTU * (1 + C_ratio^2)^(-0.5))

Calculations:

Q = ε * C_min * (T_h_in - T_c_in)

T_h_out = T_h_in - Q / C_min

T_c_out = T_c_in + Q / (C_min / C_ratio)

Display:

- Digital gauges for ε (%), Q (W), T_h_out, T_c_out

- A simple SVG temperature diagram (two thermometers or a bar chart)

- Real-time update when sliders move

- Clean, modern UI with dark/light mode toggle

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable
