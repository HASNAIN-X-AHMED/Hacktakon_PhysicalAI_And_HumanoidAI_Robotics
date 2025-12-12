---
sidebar_position: 7
title: "Humanoid Kinematics & Dynamics"
---

# Humanoid Kinematics & Dynamics

## Introduction to Humanoid Robotics

Humanoid robots are designed to mimic the structure and movement patterns of human beings. They typically feature a head, torso, two arms, and two legs, which enables them to operate in human-designed environments and interact with human tools and interfaces. The study of humanoid kinematics and dynamics is fundamental to understanding how these complex systems move, balance, and interact with their environment.

Humanoid robots present unique challenges compared to other robot types due to their:
- High degrees of freedom (typically 30+ joints)
- Underactuated systems (fewer actuators than degrees of freedom)
- Dynamic balance requirements
- Complex multi-limbed coordination

## Humanoid Robot Kinematics

![Humanoid Kinematics](/img/humanoid-kinematics.png)

*Figure 1: Humanoid robot kinematic chains showing arms, legs, spine, and neck structures*

### Forward Kinematics
Forward kinematics calculates the position and orientation of the end-effector given the joint angles. For humanoid robots, this involves multiple kinematic chains (arms, legs, spine).

The transformation from joint space to Cartesian space is represented as:
```
T = f(θ₁, θ₂, ..., θₙ)
```

Where T is the transformation matrix and θᵢ are the joint angles.

### Inverse Kinematics
Inverse kinematics solves for the joint angles required to achieve a desired end-effector position and orientation. For humanoid robots, this is often an underdetermined system requiring optimization techniques.

Common approaches include:
- Analytical solutions (for simple chains)
- Numerical methods (Jacobian-based)
- Optimization-based approaches (minimizing joint velocities, energy, etc.)

### Kinematic Chains in Humanoids
Humanoid robots typically have multiple interconnected kinematic chains:
- **Left Arm Chain**: Shoulder → Elbow → Wrist
- **Right Arm Chain**: Shoulder → Elbow → Wrist
- **Left Leg Chain**: Hip → Knee → Ankle
- **Right Leg Chain**: Hip → Knee → Ankle
- **Spine Chain**: Torso segments
- **Neck Chain**: Head orientation

## Humanoid Dynamics

### Equations of Motion
The dynamics of humanoid robots are governed by the Lagrange-Euler equations or Newton-Euler formulations:

```
M(q)q̈ + C(q, q̇)q̇ + g(q) = τ + J^T F
```

Where:
- M(q) is the mass matrix
- C(q, q̇) contains Coriolis and centrifugal terms
- g(q) represents gravitational forces
- τ is the joint torques
- J is the Jacobian matrix
- F represents external forces

### Center of Mass (CoM)
The center of mass is critical for humanoid balance and stability. For a humanoid robot:
```
CoM = Σ(mᵢ * pᵢ) / Σmᵢ
```

Where mᵢ is the mass of link i and pᵢ is its position vector.

### Zero Moment Point (ZMP)
The ZMP is a crucial concept for humanoid locomotion and balance:
```
ZMP_x = (Σ(mᵢ * (ẍᵢ * zᵢ - z̈ᵢ * xᵢ)) - Σ(mᵢ * g * (xᵢ - x_g))) / (Σ(mᵢ * g) - Σ(mᵢ * z̈ᵢ))
```

For stable walking, the ZMP must remain within the support polygon defined by the feet.

## Python/ROS2 Example: Humanoid Inverse Kinematics

Here's an example of implementing inverse kinematics for a humanoid arm:

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState
from geometry_msgs.msg import PoseStamped
from std_msgs.msg import Float64MultiArray
import numpy as np
from scipy.spatial.transform import Rotation as R
import math

class HumanoidKinematicsNode(Node):
    def __init__(self):
        super().__init__('humanoid_kinematics_node')

        # Publishers and subscribers
        self.target_sub = self.create_subscription(
            PoseStamped, '/humanoid/right_hand_target', self.target_callback, 10)
        self.joint_cmd_pub = self.create_publisher(
            JointState, '/joint_commands', 10)

        # Initialize humanoid arm parameters (simplified 3-DOF arm)
        self.arm_lengths = [0.3, 0.3, 0.2]  # Shoulder to elbow, elbow to wrist, wrist to end-effector
        self.current_joint_angles = [0.0, 0.0, 0.0]  # [shoulder, elbow, wrist]

        # Timer for IK computation
        self.ik_timer = self.create_timer(0.05, self.compute_ik)  # 20 Hz

        self.target_pose = None
        self.new_target = False

    def target_callback(self, msg):
        """Callback for target pose"""
        self.target_pose = msg.pose
        self.new_target = True
        self.get_logger().info(f'Received new target: {msg.pose.position}')

    def forward_kinematics(self, joint_angles):
        """Compute forward kinematics for simplified 3-DOF arm"""
        # Simplified planar arm (shoulder, elbow, wrist)
        # Joint angles: [shoulder_yaw, elbow_pitch, wrist_pitch]

        q1, q2, q3 = joint_angles

        # Link lengths
        l1, l2, l3 = self.arm_lengths

        # Calculate end-effector position
        x = l1 * math.cos(q1) + l2 * math.cos(q1 + q2) + l3 * math.cos(q1 + q2 + q3)
        y = l1 * math.sin(q1) + l2 * math.sin(q1 + q2) + l3 * math.sin(q1 + q2 + q3)

        return np.array([x, y, 0.0])  # Simplified to 2D planar motion

    def inverse_kinematics(self, target_pos):
        """Compute inverse kinematics for simplified 3-DOF arm"""
        # Simplified planar 2-link inverse kinematics
        # Target position in 2D plane
        x, y = target_pos[0], target_pos[1]

        # Link lengths
        l1, l2, l3 = self.arm_lengths

        # Total reach
        total_reach = l1 + l2 + l3

        # Check if target is reachable
        distance = math.sqrt(x**2 + y**2)
        if distance > total_reach:
            # Scale target to reachable distance
            x *= total_reach / distance
            y *= total_reach / distance

        # Calculate joint angles using geometric approach
        # For 2-link manipulator: first calculate elbow angle, then shoulder, then wrist
        cos_q2 = (x**2 + y**2 - l1**2 - l2**2) / (2 * l1 * l2)
        cos_q2 = max(-1, min(1, cos_q2))  # Clamp to [-1, 1] for numerical stability
        q2 = math.acos(cos_q2)

        k1 = l1 + l2 * math.cos(q2)
        k2 = l2 * math.sin(q2)

        q1 = math.atan2(y, x) - math.atan2(k2, k1)
        q3 = 0.0  # Simplified wrist angle

        return [q1, q2, q3]

    def compute_ik(self):
        """Compute and publish inverse kinematics solution"""
        if self.target_pose is not None and self.new_target:
            target_pos = np.array([
                self.target_pose.position.x,
                self.target_pose.position.y,
                self.target_pose.position.z
            ])

            # For this simplified example, we'll work in 2D
            target_2d = np.array([target_pos[0], target_pos[1]])

            # Compute inverse kinematics
            joint_angles = self.inverse_kinematics(target_2d)

            # Create joint state message
            joint_state = JointState()
            joint_state.name = ['right_shoulder_yaw', 'right_elbow_pitch', 'right_wrist_pitch']
            joint_state.position = joint_angles
            joint_state.header.stamp = self.get_clock().now().to_msg()
            joint_state.header.frame_id = 'base_link'

            self.joint_cmd_pub.publish(joint_state)
            self.current_joint_angles = joint_angles
            self.new_target = False

            self.get_logger().info(f'Published joint angles: {joint_angles}')

    def compute_com(self, joint_angles):
        """Compute center of mass (simplified)"""
        # This is a simplified calculation
        # In practice, you would need the mass and position of each link
        com_x = 0.0
        com_y = 0.0
        total_mass = 1.0  # Simplified total mass

        # Simplified CoM calculation based on joint configuration
        # Real implementation would use detailed mass properties
        for i, angle in enumerate(joint_angles):
            # Add contribution of each joint based on its position
            com_x += math.cos(angle) * (i + 1) * 0.1
            com_y += math.sin(angle) * (i + 1) * 0.1

        return np.array([com_x / total_mass, com_y / total_mass, 0.0])

def main(args=None):
    rclpy.init(args=args)
    kinematics_node = HumanoidKinematicsNode()

    try:
        rclpy.spin(kinematics_node)
    except KeyboardInterrupt:
        pass
    finally:
        kinematics_node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Balance Control

### Static vs. Dynamic Balance
- **Static Balance**: Center of mass remains within the support polygon at all times
- **Dynamic Balance**: Uses momentum and motion to maintain balance (like walking)

### Balance Control Strategies
- **Cart-Table Model**: Simplified model treating robot as inverted pendulum
- **Linear Inverted Pendulum Mode (LIPM)**: Assumes constant height CoM
- **Capture Point**: Point where robot can come to rest given current momentum

### Walking Patterns
- **ZMP-based Walking**: Maintains ZMP within support polygon
- **Preview Control**: Uses future ZMP reference for smoother walking
- **Pendulum-based Walking**: Uses natural dynamics of inverted pendulum

## Humanoid Control Architecture

### Hierarchical Control
1. **High-level Planning**: Task planning and motion planning
2. **Mid-level Control**: Balance control, gait generation
3. **Low-level Control**: Joint control, trajectory following

### Control Frequencies
- **High-level**: 1-10 Hz (planning, decision making)
- **Mid-level**: 10-100 Hz (balance, gait)
- **Low-level**: 100-1000 Hz (joint control)

## Stability Analysis

### Lyapunov Stability
For humanoid systems, stability is often analyzed using Lyapunov functions that consider energy and momentum.

### Support Polygon
The support polygon is defined by the contact points with the ground. For bipedal walking:
- Single support: When only one foot is in contact
- Double support: When both feet are in contact

## Simulation Considerations

### Physics Simulation
- Accurate mass and inertia properties
- Realistic friction models
- Proper contact dynamics
- Stable integration methods

### Control Implementation
- Discretization effects
- Sensor noise and delay
- Actuator limitations
- Real-time constraints

## Common Humanoid Platforms

### Research Platforms
- **Honda ASIMO**: Pioneering humanoid with advanced mobility
- **Boston Dynamics Atlas**: High-performance dynamic humanoid
- **Toyota HRP-4**: Humanoid optimized for household tasks
- **Kawada HRP-2**: Research platform for humanoid studies

### Open Source Platforms
- **ROBOTIS OP3**: Affordable humanoid for research and education
- **NAO**: Small humanoid for education and research
- **Pepper**: Humanoid for human interaction

## Challenges in Humanoid Robotics

### Mechanical Challenges
- Weight distribution and balance
- Power consumption and battery life
- Actuator performance and efficiency
- Mechanical complexity and maintenance

### Control Challenges
- Real-time computation requirements
- Uncertainty and disturbances
- Multi-limbed coordination
- Dynamic balance during locomotion

### Sensing Challenges
- State estimation in dynamic motion
- Environmental perception
- Force and tactile sensing
- Sensor fusion for robust state estimation

## Best Practices

1. **Model Validation**: Validate kinematic and dynamic models experimentally
2. **Safety First**: Implement multiple safety layers and emergency stops
3. **Modular Design**: Build modular control components for maintainability
4. **Simulation**: Extensive simulation before real robot testing
5. **Calibration**: Regular calibration of sensors and actuators
6. **Testing**: Systematic testing of individual components and integrated systems

## Summary

Humanoid kinematics and dynamics form the foundation of humanoid robotics, requiring sophisticated mathematical models and control strategies. Understanding these principles is essential for developing stable, efficient, and capable humanoid robots that can operate safely in human environments.