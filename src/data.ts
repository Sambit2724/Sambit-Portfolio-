/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Skill, Project, TimelineEvent } from "./types";

export const PERSONAL_INFO = {
  name: "Sambit Maharana",
  title: "Embedded Software & Firmware Engineer",
  subTitle: "Bridging Low-Level Silicon & High-Level Intelligence",
  email: "sambitmaharana08@gmail.com",
  linkedin: "https://linkedin.com/in/sambit-maharana",
  github: "https://github.com/sambitmaharana",
  whatsapp: "+910000000000",
  location: "India",
  education: {
    degree: "B.Tech in Electronics & Telecommunication Engineering",
    focus: "Embedded Systems, Low-Level APIs, Computer Vision Edge Deployment"
  },
  bio: "Highly technical Embedded systems developer specializing in bare-metal microcontrollers (STM32/ARM Cortex) and Embedded Linux. Solid experience programming registers directly, executing real-time communications, developing automated hardware testing systems, and deploying optimized edge AI models."
};

export const SKILLS: Skill[] = [
  {
    name: "C",
    category: "Languages",
    level: 95,
    experienceYears: 4,
    projectsCount: 8,
    description: "Expertise in Embedded C, pointer manipulation, direct memory mapping, interrupt handlers (ISRs), writing HAL-less register routines, and memory layout optimization for resource-constrained MCUs.",
    codeSnippet: `/**
 * Bare-metal Register config for PC13 (STM32 LED) Output
 */
#include "stm32f4xx.h"

void GPIO_Init(void) {
    // 1. Enable Clock for GPIOC Port in RCC AHB1
    RCC->AHB1ENR |= RCC_AHB1ENR_GPIOCEN;

    // 2. Clear then Set Mode for Pin 13 as Output (01)
    GPIOC->MODER &= ~(3U << (13 * 2));
    GPIOC->MODER |=  (1U << (13 * 2));

    // 3. Clear OTYPER Bit for Push-Pull Output
    GPIOC->OTYPER &= ~(1U << 13);

    // 4. Set OSPEEDR to Medium Speed (01)
    GPIOC->OSPEEDR &= ~(3U << (13 * 2));
    GPIOC->OSPEEDR |=  (1U << (13 * 2));
}

void Toggle_LED(void) {
    GPIOC->ODR ^= (1U << 13); // XOR matching bit
}`
  },
  {
    name: "STM32",
    category: "Embedded STM32",
    level: 92,
    experienceYears: 3,
    projectsCount: 6,
    description: "Deep engineering on STM32F4/F7 Cortex-M microcontrollers. Extensive experience configuring ADC, DMA, timers (PWM/Capture), UART/I2C/SPI registers, and using SystemTick timers.",
    codeSnippet: `/**
 * Configures USART2 for Asynchronous Tx-Rx with DMA channel support
 */
void USART2_DMA_Config(void) {
    // Enable USART2 and DMA1 Clocks
    RCC->APB1ENR |= RCC_APB1ENR_USART2EN;
    RCC->AHB1ENR |= RCC_AHB1ENR_DMA1EN;

    // Configure USART2 Baud Rate (115200 at 16MHz)
    USART2->BRR = 0x008B; 

    // Enable Receiver, Transmitter and Rx DMA request
    USART2->CR1 |= USART_CR1_TE | USART_CR1_RE | USART_CR1_UE;
    USART2->CR3 |= USART_CR3_DMAR; // Enable DMA Transmitter

    // Config DMA1 Stream 5 Channel 4 for USART2 RECV
    DMA1_Stream5->PAR = (uint32_t)&(USART2->DR);
    DMA1_Stream5->M0AR = (uint32_t)g_rx_buffer;
    DMA1_Stream5->NDTR = BUFFER_SIZE;
    DMA1_Stream5->CR |= DMA_SxCR_MINC | DMA_SxCR_CIRC | DMA_SxCR_EN;
}`
  },
  {
    name: "ARM",
    category: "Embedded STM32",
    level: 88,
    experienceYears: 3,
    projectsCount: 5,
    description: "Understanding ARM Cortex-M architecture pipelines, priority vector tables (NVIC), system control registers, memory mapping (SRAM, Flash, Peripherals), and basic assembly instructions.",
    codeSnippet: `; NVIC Vector Table Address Relocation Routine
LDR R0, =0xE000ED08   ; VTOR register Address
LDR R1, =0x08004000   ; New vector table offset in Flash
STR R1, [R0]          ; Store new address block
ALIGN`
  },
  {
    name: "Embedded Linux",
    category: "Systems",
    level: 82,
    experienceYears: 2,
    projectsCount: 4,
    description: "Experience configuring Linux kernels for single board computers (SBC), managing RootFS, building network bridges, compiling bootloaders, and interfacing via direct serial terminals (Minicom, Picocom).",
    codeSnippet: `# Building custom kernel and kernel modules
make ARCH=arm CROSS_COMPILE=arm-linux-gnueabihf- bcm2709_defconfig
make ARCH=arm CROSS_COMPILE=arm-linux-gnueabihf- zImage modules dtbs -j$(nproc)
# Installs modular compiled drivers to system space
sudo make ARCH=arm CROSS_COMPILE=arm-linux-gnueabihf- modules_install INSTALL_MOD_PATH=/media/rootfs`
  },
  {
    name: "UART / I2C / GPIO",
    category: "Protocols",
    level: 90,
    experienceYears: 3,
    projectsCount: 7,
    description: "Designing interfaces with hardware components, implementing packet structures, error correction (parity, check bits, CRC), and diagnosing wave signals with digital logic analyzers.",
    codeSnippet: `/**
 * Send byte data over I2C channel
 */
uint8_t I2C_Transmit_Byte(I2C_TypeDef *I2C, uint8_t devAddr, uint8_t data) {
    // Generate Master START condition
    I2C->CR1 |= I2C_CR1_START;
    while (!(I2C->SR1 & I2C_SR1_SB)); // Wait until Start generated

    // Write client address with write bit
    I2C->DR = devAddr & ~0x1;
    while (!(I2C->SR1 & I2C_SR1_ADDR)); // Wait for ACK
    (void)I2C->SR2; // Clear ADDR flag by reading status registers

    // Write data payload
    I2C->DR = data;
    while (!(I2C->SR1 & I2C_SR1_TXE)); // Wait until Tx buffer is empty

    // STOP master phase
    I2C->CR1 |= I2C_CR1_STOP;
    return 1;
}`
  },
  {
    name: "Python",
    category: "Languages",
    level: 86,
    experienceYears: 3,
    projectsCount: 5,
    description: "Scientific calculation, computer vision pipelines using OpenCV and NumPy, scripting automated UART flashing routines, and visualizing testing performance on dashboards.",
    codeSnippet: `# Automation script validating response delay on STM32 nodes over serial
import serial
import time

ser = serial.Serial('/dev/ttyUSB0', 115200, timeout=1)

def ping_node(test_cmd):
    start = time.perf_counter()
    ser.write(bytes([0x02, len(test_cmd)]) + test_cmd.encode('ascii') + b'\\x03')
    response = ser.read(10)
    delay = (time.perf_counter() - start) * 1000 # in ms
    is_valid = response.startswith(b'\\x06')
    return is_valid, delay

print(f"Node response verified: {ping_node('PING_SENSOR')}")`
  },
  {
    name: "AI / ML Edge",
    category: "AI/ML",
    level: 84,
    experienceYears: 2,
    projectsCount: 3,
    description: "Optimizing neural networks for edge inference, image processing pipelines, running lightweight computer vision algorithms, and integrating predictions into continuous system actions.",
    codeSnippet: `# Quantizing Face tracker on embedded SBC using Haar-Cascades
import cv2
import numpy as np

def run_edge_detector(img_path):
    face_cascade = cv2.CascadeClassifier('haarcascade_frontalface_default.xml')
    img = cv2.imread(img_path)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    gray_eq = cv2.equalizeHist(gray) # Compensation for ambient lights
    
    # 95% accuracy achieved with scaling ratio tuning
    faces = face_cascade.detectMultiScale(gray_eq, scaleFactor=1.1, minNeighbors=5)
    
    print(f"Identified {len(faces)} target matrices on screen.")
    return len(faces) > 0`
  },
  {
    name: "Shell Scripting",
    category: "Systems",
    level: 85,
    experienceYears: 2.5,
    projectsCount: 6,
    description: "Automating root system deployment configurations, serial bridges, configuring environment paths on embedded boards, and scripting automated hardware tests.",
    codeSnippet: `#!/bin/bash
# Embedded board auto-diagnostics & telemetry reporter
echo "==== SAMBIT BOARD SCANNER ===="
cpu_temp=$(cat /sys/class/thermal/thermal_zone0/temp 2>/dev/null)
echo "Core Temp: $((cpu_temp/1000))°C"

echo "Verifying Serial Interfaces..."
for port in /dev/ttyS* /dev/ttyAMA*; do
    if [ -e "$port" ]; then
        echo "Active Serial Pin: $port"
    fi
done`
  }
];

export const PROJECTS: Project[] = [
  {
    id: "stm32-comm",
    title: "Master-Slave USART System",
    subtitle: "Bare-Metal Register Programming & Protocol Design",
    tech: ["Embedded C", "STM32F4", "ARM Cortex", "UART", "Logic Analyzer", "Minicom"],
    description: "Interconnected two STM32F401VG microcontrollers using custom master-slave register configurations. Implemented a proprietary packet frame structure, enabling robust hardware communication verified via interactive simulation.",
    bullets: [
      "Wrote custom low-level driver codes from scratch directly editing AHB/APB peripheral register addresses.",
      "Engineered cyclic buffers (ring-buffers) with interrupt-driven RX handle mechanisms preventing frame drops.",
      "Designed a light package frame format comprising [STX][CMD_BYTE][DATA_LENGTH][PAYLOAD_ARRAY][CRC_CHECKSUM][ETX] for parity safety.",
      "Configured logic gates, evaluated transmission waves with Saleae Logic analyzers, and interfaced the terminal output on GCC GNU Linux using PICCOM/Minicom terminal wrappers."
    ],
    codeHighlight: `/**
 * Interrupt Service Routine (ISR) triggered by incoming USART2 byte data.
 * Places bytes directly in a Ring Buffer to prevent hardware RX queue blocks.
 */
void USART2_IRQHandler(void) {
    if (USART2->SR & USART_SR_RXNE) {
        uint8_t received_byte = (uint8_t)(USART2->DR & 0xFF);
        
        // Custom ring buffer insertion without HAL overhead
        uint32_t next_head = (RxRingBuffer.head + 1) % RING_BUFFER_SIZE;
        if (next_head != RxRingBuffer.tail) {
            RxRingBuffer.buffer[RxRingBuffer.head] = received_byte;
            RxRingBuffer.head = next_head;
        } else {
            // Buffer Overflow Flag - triggers custom system safety interrupt
            System_Report_Exception(ERR_USART_RX_OVERRUN);
        }
    }
}`,
    metricLabel: "Packet Validation Rate",
    metricValue: "99.99%"
  },
  {
    id: "ai-edge",
    title: "AI Face & Object Tracking",
    subtitle: "Quantized Computer Vision on Embedded SBCs",
    tech: ["Python", "OpenCV", "NumPy", "Matplotlib", "Haar Cascades", "Edge SBC"],
    description: "Designed a optimized computer vision software stack optimized for lightweight, real-time facial and object recognition on low-powered edge devices. Maximized FPS through light structures and grey-scale matrix pooling.",
    bullets: [
      "Optimized sliding-window classifiers, matching video frames directly in downscaled numpy matrices.",
      "Maintained a solid 95%+ detection precision in variable lightning conditions by implementing dynamic histogram equalization blocks.",
      "Tuned camera polling timers using non-blocking OpenCV queues, allowing embedded systems to run inference concurrently.",
      "Generated performance analytics graphs utilizing Matplotlib profiling inference speeds against resolution ratios."
    ],
    codeHighlight: `# Optimized downscaling & equalization queue pipeline
import cv2
import numpy as np

def run_face_inference(camera_stream, detect_scale=1.1, num_neighbors=5):
    # Non-blocking read of active camera stream buffer
    ret, frame = camera_stream.read()
    if not ret:
        return []
        
    # Standard 1/2 size downscaling to decrease pixel operations count by 4x
    h, w = frame.shape[:2]
    small_frame = cv2.resize(frame, (w // 2, h // 2), interpolation=cv2.INTER_LINEAR)
    
    # Grid math transformations and local light balance
    gray = cv2.cvtColor(small_frame, cv2.COLOR_BGR2GRAY)
    balanced_gray = cv2.equalizeHist(gray)
    
    # Detect scaled regions and multiply coordinates back to scale
    faces = cv2.CascadeClassifier('face_model.xml').detectMultiScale(
        balanced_gray, scaleFactor=detect_scale, minNeighbors=num_neighbors
    )
    return [(x*2, y*2, w*2, h*2) for (x,y,w,h) in faces]`,
    metricLabel: "Edge Inference Time",
    metricValue: "24 ms"
  }
];

export const TIMELINE: TimelineEvent[] = [
  {
    year: "2025",
    role: "Embedded Firmware & Automation Intern",
    company: "Moschip Technologies",
    location: "Hyderabad, India",
    description: "Underwent rigorous product engineering workflows specializing in firmware development, custom device interface integrations, and embedded operating system tools validation.",
    bullets: [
      "Developed bare-metal register programs, validating SPI and I2C peripheral drivers on STM32 nodes.",
      "Configured custom embedded Linux kernel modules on developer ARM boards, increasing boot optimization parameters.",
      "Created Python and Shell modules that automated serial flash testing of microcontrollers, decreasing programmer verification duration by up to 40%.",
      "Drafted technical specification charts, analyzing wave integrity and voltage ratings of custom communication modules."
    ],
    icon: "Cpu"
  }
];

export const CERTIFICATIONS = [
  {
    title: "Cisco Linux Essentials",
    issuer: "Cisco Systems",
    icon: "ShieldAlert",
    description: "In-depth validation covering Linux directory file-system hierarchies, permissions models, bash utilities, networking configuration, and system administrative script programming."
  },
  {
    title: "Cisco Python Programming",
    issuer: "Cisco Systems",
    icon: "Binary",
    description: "Professional certification validating scientific calculations, data analytics libraries, process management queues, and object-oriented backend automation structures."
  },
  {
    title: "AIML Specialist Certification",
    issuer: "Edu/Tech Alliance",
    icon: "Brain",
    description: "Acquired expertise designing edge-ready neural network matrices, quantizing deep learning structures, executing frame extraction math, and running CV models on limited hardware cores."
  }
];
