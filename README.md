# EC2 Database Schema

## Overview

This module defines the database schema for managing Amazon EC2 resources using **Drizzle ORM and PostgreSQL**.

The current implementation consists of four tables:

| No. | Table | Description |
|---|---|---|
| 1 | `amis` | Stores Amazon Machine Image information. |
| 2 | `instances` | Stores EC2 instance configuration and networking details. |
| 3 | `security_groups` | Stores firewall configuration and access rules. |
| 4 | `ebs_volumes` | Stores Elastic Block Store volume information. |

## Project Structure

```text
src/
└── db/
    └── schema/
        ├── amis.ts
        ├── instances.ts
        ├── security-groups.ts
        ├── ebs-volumes.ts
        └── index.ts
```

---

## 1. AMIs (`amis`)

### Purpose

The `amis` table stores information about Amazon Machine Images (AMIs).

An AMI is a template used to launch EC2 instances. It contains the operating system and other configuration required to initialize an instance.

A single AMI can be used to launch multiple EC2 instances.

### Columns

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Primary key |
| ami_id | VARCHAR(100) | Unique AMI identifier |
| name | VARCHAR(255) | AMI name |
| description | TEXT | AMI description |
| owner_id | VARCHAR(100) | AWS account ID of image owner |
| architecture | VARCHAR(30) | x86_64 or arm64 |
| platform | VARCHAR(50) | Linux or Windows |
| operating_system | VARCHAR(100) | Ubuntu, Amazon Linux, Windows, etc. |
| root_device_type | VARCHAR(30) | EBS or instance-store |
| root_device_name | VARCHAR(100) | Root device name |
| virtualization_type | VARCHAR(30) | HVM or paravirtual |
| boot_mode | VARCHAR(30) | UEFI or legacy BIOS |
| ena_support | BOOLEAN | Whether enhanced networking is supported |
| is_public | BOOLEAN | Whether the AMI is publicly available |
| state | VARCHAR(30) | AMI availability state |
| creation_date | TIMESTAMP | Original AMI creation date |
| deprecation_time | TIMESTAMP | AMI deprecation date |
| image_size_gib | INTEGER | Image size in GiB |
| region | VARCHAR(30) | AWS region |
| created_at | TIMESTAMP | Database record creation time |
| updated_at | TIMESTAMP | Database record update time |

### Sample Record

```json
{
  "amiId": "ami-ubuntu24",
  "name": "Ubuntu Server 24.04 LTS",
  "ownerId": "099720109477",
  "architecture": "x86_64",
  "platform": "linux",
  "operatingSystem": "Ubuntu",
  "rootDeviceType": "ebs",
  "rootDeviceName": "/dev/sda1",
  "virtualizationType": "hvm",
  "bootMode": "uefi",
  "enaSupport": true,
  "isPublic": true,
  "state": "available",
  "region": "ap-south-1"
}
```

*Sample values are illustrative and should be replaced with actual regional AMI metadata.*

---

## 2. EC2 Instances (`instances`)

### Purpose

The `instances` table stores the primary configuration of EC2 virtual machines.

It maintains information about:

- Instance identification and configuration.
- Selected AMI.
- Instance lifecycle state.
- VPC and subnet association.
- Key pair configuration.
- Primary ENI information.
- Primary private and public IP addresses.
- Instance tags.

### Columns

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Primary key |
| instance_id | VARCHAR(100) | Unique EC2 instance identifier |
| name | VARCHAR(255) | Instance name |
| ami_id | VARCHAR(100) | Reference to AMI |
| instance_type | VARCHAR(50) | t2.micro, t3.micro, etc. |
| vpc_id | VARCHAR(100) | Associated VPC |
| subnet_id | VARCHAR(100) | Associated subnet |
| state | VARCHAR(30) | Instance lifecycle state |
| key_pair_name | VARCHAR(255) | SSH key pair name |
| eni_id | VARCHAR(100) | Primary network interface ID |
| private_ip | VARCHAR(45) | Primary private IP address |
| public_ip | VARCHAR(45) | Primary public IP address |
| tags | JSONB | Instance key-value tags |
| created_at | TIMESTAMP | Database record creation time |
| updated_at | TIMESTAMP | Database record update time |

### Sample Record

```json
{
  "instanceId": "i-001",
  "name": "MyServer",
  "amiId": "ami-ubuntu24",
  "instanceType": "t3.micro",
  "vpcId": "vpc-001",
  "subnetId": "subnet-001",
  "state": "running",
  "keyPairName": "myserver-key",
  "eniId": "eni-001",
  "privateIp": "10.0.1.25",
  "publicIp": "3.25.149.25",
  "tags": {
    "Environment": "Development",
    "Project": "AWS-Clone"
  }
}
```

### Supported Instance States

- pending
- running
- stopping
- stopped
- shutting-down
- terminated

---

## 3. Security Groups (`security_groups`)

### Purpose

The `security_groups` table stores virtual firewall configurations associated with EC2 instances.

Security groups control inbound and outbound network traffic.

Each security group contains:

- Security group identification.
- Associated instance.
- Group name and description.
- Inbound firewall rules.
- Outbound firewall rules.

### Columns

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Primary key |
| security_group_id | VARCHAR(100) | Unique security group identifier |
| instance_id | VARCHAR(100) | Reference to EC2 instance |
| name | VARCHAR(255) | Security group name |
| description | TEXT | Security group description |
| inbound_rules | JSONB | Inbound firewall rules |
| outbound_rules | JSONB | Outbound firewall rules |
| created_at | TIMESTAMP | Database record creation time |
| updated_at | TIMESTAMP | Database record update time |

### Firewall Rule Structure

Each rule supports:

| Property | Description |
|---|---|
| protocol | TCP, UDP, ICMP or -1 |
| fromPort | Starting port |
| toPort | Ending port |
| cidr | IPv4 CIDR range |
| ipv6Cidr | IPv6 CIDR range |
| sourceSecurityGroupId | Referenced security group |
| description | Rule description |

### Sample Record

```json
{
  "securityGroupId": "sg-001",
  "instanceId": "i-001",
  "name": "MyServer-SG",
  "description": "Server access rules",
  "inboundRules": [
    {
      "protocol": "tcp",
      "fromPort": 22,
      "toPort": 22,
      "cidr": "49.36.0.0/16",
      "description": "SSH access"
    },
    {
      "protocol": "tcp",
      "fromPort": 80,
      "toPort": 80,
      "cidr": "0.0.0.0/0",
      "description": "HTTP access"
    },
    {
      "protocol": "tcp",
      "fromPort": 443,
      "toPort": 443,
      "cidr": "0.0.0.0/0",
      "description": "HTTPS access"
    }
  ],
  "outboundRules": [
    {
      "protocol": "-1",
      "fromPort": 0,
      "toPort": 0,
      "cidr": "0.0.0.0/0",
      "description": "Allow all outbound traffic"
    }
  ]
}
```

### Important Notes

- Inbound rules control incoming traffic.
- Outbound rules control outgoing traffic.
- Rules are stateful: return traffic for an allowed connection is automatically permitted.
- AWS security groups are technically associated with ENIs, not directly with EC2 instances.
- The current implementation uses `instance_id` to simplify the V1 relationship.

---

## 4. EBS Volumes (`ebs_volumes`)

### Purpose

The `ebs_volumes` table stores information about Elastic Block Store volumes.

EBS provides persistent block storage for EC2 instances.

A volume can be:

- Created and kept unattached.
- Attached to an EC2 instance.
- Detached from an instance.
- Used as a root volume or additional data volume.

### Columns

| Column | Data Type | Description |
|---|---|---|
| id | UUID | Primary key |
| volume_id | VARCHAR(100) | Unique EBS volume identifier |
| instance_id | VARCHAR(100) | Associated EC2 instance; nullable |
| device_name | VARCHAR(100) | Device attachment name |
| volume_type | VARCHAR(30) | gp3, gp2, io1, io2, st1, sc1 |
| size_gib | INTEGER | Volume size in GiB |
| iops | INTEGER | Provisioned IOPS |
| throughput | INTEGER | Throughput in MiB/s |
| availability_zone | VARCHAR(50) | AWS Availability Zone |
| encrypted | BOOLEAN | Whether volume encryption is enabled |
| state | VARCHAR(30) | Volume lifecycle state |
| is_root_volume | BOOLEAN | Whether volume is a root volume |
| created_at | TIMESTAMP | Database record creation time |
| updated_at | TIMESTAMP | Database record update time |

### Sample Record

```json
{
  "volumeId": "vol-001",
  "instanceId": "i-001",
  "deviceName": "/dev/sda1",
  "volumeType": "gp3",
  "sizeGib": 8,
  "iops": 3000,
  "throughput": 125,
  "availabilityZone": "ap-south-1a",
  "encrypted": true,
  "state": "in-use",
  "isRootVolume": true
}
```

### Supported Volume States

- creating
- available
- in-use
- deleting
- deleted
- error

---

## 5. Database Relationships

The four tables are connected through foreign-key relationships.

```mermaid
erDiagram
    AMIS ||--o{ INSTANCES : launches
    INSTANCES ||--o{ SECURITY_GROUPS : has
    INSTANCES o|--o{ EBS_VOLUMES : attaches

    AMIS {
        uuid id PK
        varchar ami_id UK
        varchar name
        varchar architecture
        varchar platform
        varchar region
        varchar state
    }

    INSTANCES {
        uuid id PK
        varchar instance_id UK
        varchar ami_id FK
        varchar instance_type
        varchar state
        varchar vpc_id
        varchar subnet_id
        varchar eni_id
        varchar private_ip
        varchar public_ip
        jsonb tags
    }

    SECURITY_GROUPS {
        uuid id PK
        varchar security_group_id UK
        varchar instance_id FK
        varchar name
        jsonb inbound_rules
        jsonb outbound_rules
    }

    EBS_VOLUMES {
        uuid id PK
        varchar volume_id UK
        varchar instance_id FK
        integer size_gib
        varchar volume_type
        varchar state
        boolean is_root_volume
    }
```

### Relationship Summary

| Relationship | Cardinality |
|---|---|
| AMI → Instances | One-to-Many |
| Instance → Security Groups | One-to-Many (V1 simplification) |
| Instance → EBS Volumes | One-to-Many |
| EBS Volume → Instance | Many-to-One, optional |

---

## 6. Migration Commands

Generate database migrations:

```bash
npx drizzle-kit generate
```

Apply migrations:

```bash
npx drizzle-kit migrate
```

Open Drizzle Studio:

```bash
npx drizzle-kit studio
```

---

## 7. Important Architectural Considerations

### AMI Region Management

AMI identifiers are region-specific. The current schema makes `ami_id` globally unique. If multi-region support is required, use a composite unique constraint on `ami_id` and `region` instead.

### Multiple ENIs and IP Addresses

The current `instances` table stores primary ENI and IP information directly.

For future support of multiple ENIs and multiple IP addresses per ENI, introduce dedicated network interface and IP address tables.

### Security Group Associations

AWS security groups are associated with network interfaces. The current implementation uses instance-level association for simplicity. A future version should introduce an ENI-security-group mapping table.

### EBS Volume Attachments

EBS volumes can exist independently of EC2 instances. The nullable `instance_id` supports unattached volumes.

For advanced attachment history and reattachment support, introduce a separate `volume_attachments` table.

### JSONB Usage

JSONB is used for:

- Instance tags.
- Inbound security group rules.
- Outbound security group rules.

This provides flexibility without introducing additional tables for every configuration object.

---

## 8. Current Implementation Scope

The current EC2 database module supports:

- AMI registration and lookup.
- EC2 instance creation and configuration.
- Instance lifecycle state storage.
- Instance tagging.
- Primary network configuration.
- Security group and firewall rule storage.
- EBS volume creation and attachment metadata.

**Next planned module:** EC2 Instance Provisioning Service, responsible for coordinating AMI selection, instance creation, network configuration, security group assignment and root volume provisioning.

---

**Technology Stack**

- PostgreSQL
- Drizzle ORM
- TypeScript
- Node.js

**Module:** EC2 Infrastructure Management

**Version:** V1.0