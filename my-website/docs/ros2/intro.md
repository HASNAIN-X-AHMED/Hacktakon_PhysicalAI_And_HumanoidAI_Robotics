---
sidebar_position: 2
title: "ROS 2 Fundamentals"
---

# ROS 2 Fundamentals

## Introduction to ROS 2

ROS 2 (Robot Operating System 2) is the next-generation framework for robotics development. Unlike its predecessor, ROS 2 is designed from the ground up to be production-ready, with improved security, real-time capabilities, and multi-platform support. It provides a collection of libraries and tools that help developers build robot applications by providing hardware abstraction, device drivers, libraries, visualizers, message-passing, package management, and more.

ROS 2 uses the Data Distribution Service (DDS) as its middleware, enabling robust communication between processes, nodes, and even across different machines. This architecture provides better scalability, fault tolerance, and security compared to the original ROS.

## Architecture of ROS 2

![ROS 2 Architecture](/img/ros2-architecture.svg)

*Figure 1: ROS 2 architecture showing nodes, topics, services, and actions communication patterns*

### Nodes
In ROS 2, a node is a process that performs computation. Nodes are the fundamental building blocks of a ROS 2 program. Each node can perform a specific function and communicate with other nodes through topics, services, or actions.

### Topics and Messages
Topics are named buses over which nodes exchange messages. A node can publish messages to a topic or subscribe to a topic to receive messages. This creates a many-to-many relationship where multiple nodes can publish to and subscribe from the same topic.

Messages are the data structures that are passed between nodes. They are defined using a simple interface definition language and are strongly typed.

### Services
Services provide a request/reply communication pattern. A service client sends a request to a service server, which processes the request and sends back a response. This is a synchronous communication pattern.

### Actions
Actions are a more advanced communication pattern that allows for long-running tasks with feedback. They support goal requests, feedback during execution, and result reporting.

## Creating a ROS 2 Package

A ROS 2 package is the basic building block of a ROS 2 system. It contains nodes, libraries, and other resources needed to perform specific tasks.

### Package Structure
```
my_robot_package/
├── CMakeLists.txt
├── package.xml
├── src/
│   ├── publisher_node.cpp
│   └── subscriber_node.cpp
├── include/
│   └── my_robot_package/
├── launch/
├── config/
└── test/
```

## Python/ROS2 Example: Simple Publisher and Subscriber

Here's a more detailed example of ROS 2 publisher and subscriber nodes:

```python
# publisher_member_function.py
import rclpy
from rclpy.node import Node
from std_msgs.msg import String


class MinimalPublisher(Node):

    def __init__(self):
        super().__init__('minimal_publisher')
        self.publisher_ = self.create_publisher(String, 'topic', 10)
        timer_period = 0.5  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        msg = String()
        msg.data = 'Hello World: %d' % self.i
        self.publisher_.publish(msg)
        self.get_logger().info('Publishing: "%s"' % msg.data)
        self.i += 1


def main(args=None):
    rclpy.init(args=args)

    minimal_publisher = MinimalPublisher()

    rclpy.spin(minimal_publisher)

    minimal_publisher.destroy_node()
    rclpy.shutdown()


# subscriber_member_function.py
import rclpy
from rclpy.node import Node
from std_msgs.msg import String


class MinimalSubscriber(Node):

    def __init__(self):
        super().__init__('minimal_subscriber')
        self.subscription = self.create_subscription(
            String,
            'topic',
            self.listener_callback,
            10)
        self.subscription  # prevent unused variable warning

    def listener_callback(self, msg):
        self.get_logger().info('I heard: "%s"' % msg.data)


def main(args=None):
    rclpy.init(args=args)

    minimal_subscriber = MinimalSubscriber()

    rclpy.spin(minimal_subscriber)

    minimal_subscriber.destroy_node()
    rclpy.shutdown()
```

## Launch Files

ROS 2 uses launch files to start multiple nodes at once. These are written in Python:

```python
# launch/turtlebot3_dqn_stage1.launch.py
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node


def generate_launch_description():
    return LaunchDescription([
        Node(
            package='dqn_ros',
            executable='dqn_agent',
            name='dqn_agent',
            output='screen',
            parameters=[
                {'use_sim_time': True}
            ]
        ),
        Node(
            package='dqn_ros',
            executable='gazebo_env',
            name='gazebo_env',
            output='screen',
            parameters=[
                {'use_sim_time': True}
            ]
        )
    ])
```

## ROS 2 Commands

Here are some essential ROS 2 command-line tools:

- `ros2 run <package_name> <executable_name>` - Run a node
- `ros2 launch <package_name> <launch_file>` - Launch nodes from a launch file
- `ros2 topic list` - List all topics
- `ros2 topic echo <topic_name>` - Print messages from a topic
- `ros2 service list` - List all services
- `ros2 node list` - List all nodes
- `ros2 param list` - List parameters of a node

## Quality of Service (QoS)

ROS 2 introduces Quality of Service profiles that allow you to control the delivery of messages. This includes settings for reliability, durability, liveliness, and history.

```python
from rclpy.qos import QoSProfile, QoSReliabilityPolicy, QoSHistoryPolicy

# Create a QoS profile for reliable communication with keep-all history
qos_profile = QoSProfile(
    reliability=QoSReliabilityPolicy.RELIABLE,
    history=QoSHistoryPolicy.KEEP_ALL,
    depth=1
)
```

## Lifecycle Nodes

ROS 2 introduces lifecycle nodes that have a well-defined state machine, making it easier to manage complex systems with initialization, configuration, and shutdown procedures.

## Best Practices

1. **Modularity**: Design nodes to perform specific, well-defined functions
2. **Naming Conventions**: Use consistent naming for topics, services, and parameters
3. **Error Handling**: Implement proper error handling and recovery mechanisms
4. **Logging**: Use appropriate logging levels (debug, info, warn, error, fatal)
5. **Parameters**: Use parameters for configuration instead of hardcoded values
6. **Testing**: Write unit tests for your nodes and integration tests for your system

## Summary

ROS 2 provides a robust framework for developing complex robotic systems. Its improved architecture addresses many of the limitations of the original ROS while maintaining the familiar concepts that made ROS successful. Understanding these fundamentals is crucial for building effective robotic applications in Physical AI systems.