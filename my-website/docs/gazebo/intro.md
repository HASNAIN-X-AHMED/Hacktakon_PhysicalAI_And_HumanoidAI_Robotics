---
sidebar_position: 3
title: "Gazebo Simulation"
---

# Gazebo Simulation

## Introduction to Gazebo

Gazebo is a powerful 3D simulation environment for robotics that provides realistic physics simulation, high-quality graphics, and convenient programmatic interfaces. It enables testing algorithms, software, and hardware in a safe, reproducible environment before deployment on real robots. Gazebo is widely used in robotics research and development for validating control algorithms, sensor models, and robot behaviors.

Gazebo provides:
- Multiple physics engines (ODE, Bullet, Simbody)
- High-fidelity graphics rendering
- Realistic sensor simulation
- A rich model database
- Plugin system for custom functionality
- Integration with ROS/ROS2

## Gazebo Architecture

![Gazebo Architecture](/img/gazebo-architecture.svg)

*Figure 1: Gazebo simulation architecture showing physics engine, rendering engine, and sensor simulation components*

### Physics Engine
Gazebo uses physics engines to simulate the motion and interaction of objects in the 3D world. The supported engines include:
- **ODE (Open Dynamics Engine)**: Good for general-purpose simulation
- **Bullet**: Offers better performance for certain scenarios
- **Simbody**: Provides high-accuracy simulation for complex articulated systems

### Rendering Engine
Gazebo uses OGRE (Object-Oriented Graphics Rendering Engine) for high-quality 3D visualization. This allows for realistic rendering of environments and robots with proper lighting, shadows, and materials.

### Sensors
Gazebo includes realistic sensor simulation for various types of sensors:
- Camera sensors (monocular, stereo, depth)
- LiDAR sensors (2D and 3D)
- IMU sensors
- Force/torque sensors
- GPS sensors
- Contact sensors

## Creating a Gazebo World

A Gazebo world file is an XML file that describes the environment, including:
- Physics properties
- Models and their initial poses
- Lighting conditions
- Plugins

Example world file:
```xml
<?xml version="1.0" ?>
<sdf version="1.6">
  <world name="default">
    <include>
      <uri>model://ground_plane</uri>
    </include>

    <include>
      <uri>model://sun</uri>
    </include>

    <model name="my_robot">
      <include>
        <uri>model://my_robot_model</uri>
      </include>
      <pose>0 0 0.5 0 0 0</pose>
    </model>
  </world>
</sdf>
```

## Robot Modeling with URDF/SDF

### URDF (Unified Robot Description Format)
URDF is an XML format that describes robot models in ROS. It defines:
- Kinematic structure
- Visual and collision properties
- Inertial properties
- Joint types and limits

### SDF (Simulation Description Format)
SDF is the native format for Gazebo, extending URDF with simulation-specific properties:
- Physics parameters
- Sensor specifications
- Plugin configurations

## Python/ROS2 Example: Controlling a Robot in Gazebo

Here's an example of how to control a robot in Gazebo using ROS2:

```python
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
from std_msgs.msg import String
import math

class GazeboController(Node):
    def __init__(self):
        super().__init__('gazebo_controller')

        # Create publisher to send velocity commands
        self.cmd_vel_pub = self.create_publisher(Twist, '/cmd_vel', 10)

        # Timer to send commands at regular intervals
        self.timer = self.create_timer(0.1, self.move_robot)

        self.i = 0

    def move_robot(self):
        """Send velocity commands to move the robot in a square pattern"""
        msg = Twist()

        # Move in a square pattern
        if self.i < 50:  # Forward
            msg.linear.x = 0.5
            msg.angular.z = 0.0
        elif self.i < 60:  # Turn
            msg.linear.x = 0.0
            msg.angular.z = 0.5
        elif self.i < 110:  # Forward
            msg.linear.x = 0.5
            msg.angular.z = 0.0
        elif self.i < 120:  # Turn
            msg.linear.x = 0.0
            msg.angular.z = 0.5
        elif self.i < 170:  # Forward
            msg.linear.x = 0.5
            msg.angular.z = 0.0
        elif self.i < 180:  # Turn
            msg.linear.x = 0.0
            msg.angular.z = 0.5
        elif self.i < 230:  # Forward
            msg.linear.x = 0.5
            msg.angular.z = 0.0
        elif self.i < 240:  # Turn
            msg.linear.x = 0.0
            msg.angular.z = 0.5
        else:
            self.i = 0  # Reset counter

        self.cmd_vel_pub.publish(msg)
        self.i += 1

def main(args=None):
    rclpy.init(args=args)

    controller = GazeboController()

    try:
        rclpy.spin(controller)
    except KeyboardInterrupt:
        pass
    finally:
        controller.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Gazebo Plugins

Gazebo supports plugins that extend its functionality:
- **Model plugins**: Control robot models
- **Sensor plugins**: Process sensor data
- **World plugins**: Modify world behavior
- **GUI plugins**: Add custom interfaces

Example plugin code:
```cpp
#include <gazebo/gazebo.hh>
#include <gazebo/physics/physics.hh>
#include <gazebo/common/common.hh>

namespace gazebo
{
  class CustomModelPlugin : public ModelPlugin
  {
    public: void Load(physics::ModelPtr _parent, sdf::ElementPtr /*_sdf*/)
    {
      // Store the model pointer for convenience
      this->model = _parent;

      // Listen to the update event. This event is broadcast every
      // simulation iteration.
      this->updateConnection = event::Events::ConnectWorldUpdateBegin(
          std::bind(&CustomModelPlugin::OnUpdate, this));
    }

    // Called by the world update start event
    public: void OnUpdate()
    {
      // Apply a small linear velocity to the model
      this->model->SetLinearVel(math::Vector3(0.01, 0, 0));
    }

    // Pointer to the model
    private: physics::ModelPtr model;

    // Pointer to the update event connection
    private: event::ConnectionPtr updateConnection;
  };

  // Register this plugin with the simulator
  GZ_REGISTER_MODEL_PLUGIN(CustomModelPlugin)
}
```

## Integration with ROS2

Gazebo integrates seamlessly with ROS2 through Gazebo ROS packages:
- `gazebo_ros_pkgs`: Provides ROS2 interfaces for Gazebo
- `ros_gz`: Bridges between ROS2 and Gazebo
- Standard message types for sensor data and control commands

### Launching Gazebo with ROS2
```bash
# Launch Gazebo with a robot model
ros2 launch gazebo_ros empty_world.launch.py world:=/path/to/world.world

# Launch robot in Gazebo
ros2 launch my_robot_gazebo robot_spawn.launch.py
```

## Best Practices

1. **Physics Tuning**: Adjust physics parameters for realistic simulation
2. **Sensor Accuracy**: Configure sensors to match real hardware specifications
3. **Model Simplification**: Use simplified collision models for better performance
4. **Realistic Environments**: Create environments that match testing conditions
5. **Validation**: Compare simulation results with real robot behavior
6. **Performance**: Balance accuracy with simulation speed

## Common Issues and Solutions

1. **Robot Falling Through Ground**: Check collision models and physics parameters
2. **Unrealistic Movement**: Verify inertial properties and joint limits
3. **Performance Issues**: Reduce visual complexity or adjust physics step size
4. **Sensor Noise**: Configure sensor plugins to include realistic noise models

## Summary

Gazebo provides an essential simulation environment for robotics development, allowing for safe and reproducible testing of algorithms and systems. Understanding how to create realistic simulations and integrate them with ROS2 is crucial for developing robust Physical AI systems.