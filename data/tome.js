// Generated from lands-between-lab skills; `prep` lists the SysLab topics ("deck:tag") each skill needs.
window.TOME = {
 "repo": "https://github.com/rohitrmohanty/lands-between-lab",
 "parts": [
  {
   "id": 1,
   "title": "Part I: two hosts",
   "why": "Everything here runs on highlander and haligtree."
  },
  {
   "id": 2,
   "title": "Part II: all four",
   "why": "Adds hester and huang for quorum, ARM and a GPU."
  },
  {
   "id": "code",
   "title": "Part III: workloads",
   "why": "The code that runs on the lab: cronjobs, Flink jobs, services and BFFs. Go, Python and Java, tied to the platform underneath."
  },
  {
   "id": "side",
   "title": "Side quests",
   "why": "Security, Privacy, Upkeep and Watch earn badges."
  }
 ],
 "chapters": [
  {
   "id": "network",
   "title": "Network",
   "part": 1,
   "aws": "VPC",
   "why": "Everything runs over it, so faults here show up everywhere else.",
   "file": "data/network.json",
   "skills": [
    {
     "id": "net-map",
     "title": "Map the network",
     "do": "List every device on erdtree: name, MAC address, reserved IP and role.",
     "proof": "Your table matches the router's client list, with no unknown devices.",
     "prep": [
      "net:ip",
      "net:tools",
      "sec:firewall",
      "net:ports"
     ]
    },
    {
     "id": "net-ip",
     "title": "Fixed addresses",
     "do": "Reserve an IP for each host and VM outside the router's DHCP pool.",
     "proof": "After a router reboot, `ip -4 a` on every machine matches your table.",
     "prep": [
      "net:ip"
     ]
    },
    {
     "id": "net-dns",
     "title": "Names, not numbers",
     "do": "Give every machine a `home.arpa` name in erdtree's DNS or in `/etc/hosts`.",
     "proof": "`ping haligtree.home.arpa` works from every host and VM.",
     "prep": [
      "net:dns",
      "net:tools"
     ]
    },
    {
     "id": "net-path",
     "title": "Trace a packet",
     "do": "Follow one VM's traffic: virtual NIC, tap device, vmbr0, physical NIC, erdtree.",
     "proof": "`bridge link` on the host lists the VM's tap device on vmbr0.",
     "prep": [
      "net:tools",
      "linux:process",
      "net:osi"
     ]
    },
    {
     "id": "net-zones",
     "title": "Same host vs cross host",
     "do": "Measure `ping` and `iperf3` between two VMs on one host, then across hosts.",
     "proof": "A table of average latency, maximum latency and throughput for both paths.",
     "prep": [
      "net:tools",
      "edge:pi",
      "net:osi"
     ]
    },
    {
     "id": "net-vlan",
     "title": "Isolated lab network",
     "do": "Put the lab on its own VLAN or behind an OPNsense VM.",
     "proof": "A lab VM cannot ping your laptop, and only the routes you allowed work.",
     "prep": [
      "net:ip",
      "sec:firewall"
     ]
    }
   ]
  },
  {
   "id": "compute",
   "title": "Compute",
   "part": 1,
   "aws": "EC2",
   "why": "Machines you can create and replace on demand are what the cluster stands on.",
   "file": "data/compute.json",
   "skills": [
    {
     "id": "pve-hosts",
     "title": "Two hosts online",
     "do": "Install Proxmox on highlander and haligtree with the no-subscription repository.",
     "proof": "Both web UIs load on port 8006, and `apt update` runs clean on each.",
     "prep": [
      "linux:system",
      "pve:vm"
     ]
    },
    {
     "id": "pve-template",
     "title": "Golden template",
     "do": "Build one VM with cloud-init and the guest agent, clean it, and convert it to a template.",
     "proof": "A clone boots and accepts `ssh` with your key within two minutes.",
     "prep": [
      "pve:vm",
      "sec:ssh",
      "linux:files"
     ]
    },
    {
     "id": "pve-backup",
     "title": "Snapshot and backup",
     "do": "Snapshot a VM, break it and roll back; then back it up and restore it.",
     "proof": "The rollback undoes your change, and the restored VM boots.",
     "prep": [
      "pve:backup"
     ]
    },
    {
     "id": "pve-vms",
     "title": "Four lab VMs",
     "do": "Clone two VMs per host from the template, each with its own name, IP and key.",
     "proof": "`qm list` shows two VMs per host, and `ssh <name>.home.arpa` reaches each one.",
     "prep": [
      "pve:vm",
      "net:dns"
     ]
    },
    {
     "id": "pve-move",
     "title": "Move a VM across hosts",
     "do": "Restore a highlander backup on haligtree.",
     "proof": "The VM boots on haligtree and keeps its IP.",
     "prep": [
      "pve:backup",
      "pve:vm"
     ]
    }
   ]
  },
  {
   "id": "storage",
   "title": "Storage",
   "part": 1,
   "aws": "S3, EBS, EFS",
   "why": "Data has to outlive the pods and machines that use it.",
   "file": "data/storage.json",
   "skills": [
    {
     "id": "st-nas",
     "title": "Know your NAS",
     "do": "Note the NAS model, IP, free space and protocols: SMB, NFS or S3.",
     "proof": "From a VM, `nc -zv nas.home.arpa <port>` succeeds for each protocol in your note.",
     "prep": [
      "stor:nfs",
      "net:tools",
      "net:ports"
     ]
    },
    {
     "id": "st-s3",
     "title": "S3 on the NAS",
     "do": "Turn on the NAS's S3 service, or run Garage or MinIO, then create a bucket and a key.",
     "proof": "`aws s3 cp` with `--endpoint-url` uploads a file, and `aws s3 ls` lists it.",
     "prep": [
      "stor:s3"
     ]
    },
    {
     "id": "st-nfs",
     "title": "NFS share",
     "do": "Export an NFS share from the NAS and mount it on two VMs.",
     "proof": "A file written on one VM appears on the other.",
     "prep": [
      "stor:nfs"
     ]
    },
    {
     "id": "st-pv",
     "title": "Persistent volumes",
     "do": "Install an NFS provisioner and give a pod a PersistentVolumeClaim.",
     "proof": "A file survives deleting the pod, even when the new pod runs on the other host.",
     "prep": [
      "stor:nfs",
      "k8s:workloads"
     ]
    },
    {
     "id": "st-backup",
     "title": "Backups to the NAS",
     "do": "Schedule Proxmox backups to the NAS and restore one.",
     "proof": "A VM restored from the NAS boots on the other host.",
     "prep": [
      "pve:backup",
      "stor:backup"
     ]
    },
    {
     "id": "st-app-s3",
     "title": "App data in S3",
     "do": "Give the app its own bucket key as a Secret, and store its uploads in the bucket.",
     "proof": "A file uploaded through the app appears in `aws s3 ls` and survives deleting every pod.",
     "prep": [
      "stor:s3",
      "iac:secrets"
     ]
    },
    {
     "id": "st-offsite",
     "title": "Offsite copy",
     "do": "Copy the NAS backups nightly to a cloud bucket with restic or rclone, encrypted before upload.",
     "proof": "`restic snapshots` lists last night's copy, and a VM restored from the cloud boots.",
     "prep": [
      "stor:backup"
     ]
    }
   ]
  },
  {
   "id": "kubernetes",
   "title": "Kubernetes",
   "part": 1,
   "aws": "EKS",
   "why": "The cluster decides where apps run and brings them back when machines fail.",
   "file": "data/kubernetes.json",
   "skills": [
    {
     "id": "k8s-cp",
     "title": "Install k3s",
     "do": "Install a k3s server on a highlander VM with `--cluster-init --disable servicelb --disable traefik`.",
     "proof": "`kubectl get nodes` shows one Ready node.",
     "prep": [
      "k8s:k3s"
     ]
    },
    {
     "id": "k8s-workers",
     "title": "Workers on both hosts",
     "do": "Join the other three VMs as k3s agents.",
     "proof": "`kubectl get nodes -o wide` shows four Ready nodes, two per host.",
     "prep": [
      "k8s:k3s",
      "k8s:kubectl"
     ]
    },
    {
     "id": "k8s-app",
     "title": "Deploy an app",
     "do": "Run a web app as a Deployment with three replicas behind a Service.",
     "proof": "`curl` reaches the app, and a deleted pod is replaced within seconds.",
     "prep": [
      "k8s:workloads",
      "k8s:kubectl",
      "k8s:objects",
      "k8s:debug"
     ]
    },
    {
     "id": "k8s-limits",
     "title": "Requests and limits",
     "do": "Set CPU and memory requests and limits on every workload.",
     "proof": "Total memory requests across the cluster stay under 9 GB, which one host's two VMs can carry.",
     "prep": [
      "k8s:scheduling"
     ]
    },
    {
     "id": "k8s-spread",
     "title": "Spread across hosts",
     "do": "Label nodes with `topology.kubernetes.io/zone` per host and add a topology spread constraint.",
     "proof": "`kubectl get pods -o wide` shows replicas on both hosts.",
     "prep": [
      "k8s:scheduling"
     ]
    },
    {
     "id": "k8s-failover",
     "title": "Fast failover",
     "do": "Set `tolerationSeconds` to 30 for `not-ready` and `unreachable`, and give each app a PodDisruptionBudget.",
     "proof": "With haligtree powered off, its pods are running on highlander within two minutes.",
     "prep": [
      "k8s:scheduling",
      "k8s:cluster",
      "k8s:debug"
     ]
    }
   ]
  },
  {
   "id": "automation",
   "title": "Automation",
   "part": 1,
   "aws": "CloudFormation",
   "why": "Code turns a lab you click together into one you can rebuild.",
   "file": "data/automation.json",
   "skills": [
    {
     "id": "au-token",
     "title": "API token",
     "do": "Create a Proxmox API token limited to VM management.",
     "proof": "`curl` with the token lists VMs but is refused on node settings.",
     "prep": [
      "net:http",
      "pve:vm"
     ]
    },
    {
     "id": "au-tofu",
     "title": "VMs from code",
     "do": "Write an OpenTofu config that clones a VM from the template with cloud-init.",
     "proof": "`tofu apply` creates a reachable VM, and `tofu destroy` removes it.",
     "prep": [
      "iac:tofu",
      "shell:vars"
     ]
    },
    {
     "id": "au-gitops",
     "title": "Apps from git",
     "do": "Install Flux and point it at an apps repo.",
     "proof": "A merged commit changes the running app without `kubectl`.",
     "prep": [
      "iac:gitops",
      "git:remotes",
      "git:branches"
     ]
    },
    {
     "id": "au-ansible",
     "title": "Nodes from code",
     "do": "Write an Ansible playbook that installs k3s on a fresh VM and joins it.",
     "proof": "One run gives a Ready node, and a second run reports `changed=0`.",
     "prep": [
      "iac:ansible",
      "shell:script"
     ]
    },
    {
     "id": "au-rebuild",
     "title": "Destroy and rebuild",
     "do": "Destroy a worker VM and bring it back with OpenTofu, Ansible and GitOps.",
     "proof": "The worker is Ready and running its pods within 15 minutes, with no manual steps.",
     "prep": [
      "iac:tofu",
      "iac:ansible",
      "iac:gitops"
     ]
    }
   ]
  },
  {
   "id": "platform",
   "title": "Platform",
   "part": 1,
   "aws": "ELB, Route 53, ECR, CloudWatch",
   "why": "Apps need names, certificates, images and monitoring on top of the cluster.",
   "file": "data/platform.json",
   "skills": [
    {
     "id": "pl-lb",
     "title": "Load balancer",
     "do": "Install MetalLB with a reserved IP range outside DHCP; k3s's own servicelb is already off.",
     "proof": "A LoadBalancer Service gets an IP from your range and answers on it.",
     "prep": [
      "k8s:k3s",
      "net:ip"
     ]
    },
    {
     "id": "pl-secrets",
     "title": "Encrypted secrets",
     "do": "Encrypt secrets in git with SOPS and age, and decrypt them in the cluster.",
     "proof": "`git grep` finds only ciphertext, and the app still reads the secret.",
     "prep": [
      "iac:secrets"
     ]
    },
    {
     "id": "pl-metrics",
     "title": "Metrics and alerts",
     "do": "Install Prometheus with 7-day retention and a 2 GB memory limit, plus Grafana, and alert on NotReady.",
     "proof": "Stopping a worker triggers your alert within two minutes.",
     "prep": [
      "obs:metrics",
      "obs:alerts",
      "linux:text"
     ]
    },
    {
     "id": "pl-ingress",
     "title": "Ingress and TLS",
     "do": "Install Traefik with Helm, two replicas spread across hosts, plus cert-manager with a private CA.",
     "proof": "`curl https://app.home.arpa` succeeds once your CA is trusted.",
     "prep": [
      "k8s:objects",
      "net:http",
      "iac:gitops",
      "net:ports"
     ]
    },
    {
     "id": "pl-registry",
     "title": "Image registry",
     "do": "Run Zot, push your app image, and add your CA to `registries.yaml` on every node.",
     "proof": "A pod on each host runs an image pulled from `registry.home.arpa`.",
     "prep": [
      "docker:images",
      "k8s:k3s"
     ]
    }
   ]
  },
  {
   "id": "hester",
   "title": "Hester (Pi 5)",
   "part": 2,
   "aws": "Graviton",
   "why": "An ARM node and a Wi-Fi experiment, finished before hester holds quorum and DNS.",
   "file": "data/hester.json",
   "skills": [
    {
     "id": "he-setup",
     "title": "Set up hester",
     "do": "Install Raspberry Pi OS Lite with a reserved IP, a `home.arpa` name and key-only SSH.",
     "proof": "`ssh hester.home.arpa` works from both hosts.",
     "prep": [
      "linux:system",
      "sec:ssh",
      "net:ip",
      "linux:files"
     ]
    },
    {
     "id": "he-wifi",
     "title": "Wi-Fi vs Ethernet",
     "do": "From hester, run `ping -c 200` and `iperf3` to a VM over Wi-Fi, then over a cable.",
     "proof": "A table of average latency, jitter (`mdev`), loss and throughput for both links.",
     "prep": [
      "edge:pi",
      "net:tools"
     ]
    },
    {
     "id": "he-arm",
     "title": "ARM worker",
     "do": "Join hester as a k3s agent and taint it so only chosen pods land there.",
     "proof": "`kubectl get node hester -o wide` shows arm64 and Ready.",
     "prep": [
      "edge:arm",
      "k8s:scheduling"
     ]
    },
    {
     "id": "he-flaky",
     "title": "A flaky node",
     "do": "Run hester as a worker for a day on Wi-Fi, then for a day on a cable.",
     "proof": "Grafana shows hester's NotReady periods for each day, side by side.",
     "prep": [
      "obs:metrics",
      "edge:pi"
     ]
    },
    {
     "id": "he-ssd",
     "title": "Boot from SSD",
     "do": "Clone the SD card to an NVMe or USB SSD and set the bootloader to boot from it.",
     "proof": "`lsblk` shows `/` on the SSD, and hester boots with the SD card removed.",
     "prep": [
      "edge:pi",
      "stor:disks"
     ]
    }
   ]
  },
  {
   "id": "huang",
   "title": "Huang (Jetson)",
   "part": 2,
   "aws": "GPU instances",
   "why": "The lab's only GPU, kept for the pods that ask for it.",
   "file": "data/huang.json",
   "skills": [
    {
     "id": "hu-setup",
     "title": "Set up huang",
     "do": "Flash JetPack, set a reserved IP and a `home.arpa` name, and allow key-only SSH.",
     "proof": "`tegrastats` shows GPU load rise while a CUDA sample runs.",
     "prep": [
      "edge:jetson",
      "sec:ssh"
     ]
    },
    {
     "id": "hu-node",
     "title": "GPU node",
     "do": "Join huang as a k3s agent, labelled and tainted for GPU workloads.",
     "proof": "Ordinary pods avoid huang, while a pod with the toleration runs there.",
     "prep": [
      "k8s:scheduling",
      "k8s:k3s"
     ]
    },
    {
     "id": "hu-gpu",
     "title": "GPU in a pod",
     "do": "Configure the NVIDIA container runtime in k3s and add an `nvidia` RuntimeClass.",
     "proof": "A pod with `runtimeClassName: nvidia` runs a CUDA sample on huang.",
     "prep": [
      "edge:jetson",
      "k8s:scheduling"
     ]
    },
    {
     "id": "hu-model",
     "title": "Model service",
     "do": "Serve a model of 3B or smaller with a JetPack build of Ollama at `llm.home.arpa`.",
     "proof": "`curl https://llm.home.arpa` from another node returns a generated answer.",
     "prep": [
      "edge:llm",
      "net:http"
     ]
    }
   ]
  },
  {
   "id": "region",
   "title": "Region",
   "part": 2,
   "aws": "A multi-AZ region",
   "why": "Quorum across machines, so the lab survives losing either host.",
   "file": "data/region.json",
   "skills": [
    {
     "id": "rg-quorum",
     "title": "Cluster the hosts",
     "do": "Join both hosts into one Proxmox cluster, with hester as a QDevice.",
     "proof": "`pvecm status` shows three votes and `Quorate: Yes` with either host off.",
     "prep": [
      "pve:cluster"
     ]
    },
    {
     "id": "rg-etcd",
     "title": "Three control planes",
     "do": "Join k3s servers on a haligtree VM and on hester, wired, to the highlander server.",
     "proof": "With either host powered off, `kubectl get nodes` still answers.",
     "prep": [
      "k8s:k3s",
      "k8s:cluster"
     ]
    },
    {
     "id": "rg-multiarch",
     "title": "Multi-arch images",
     "do": "Build your app for amd64 and arm64 with `docker buildx` and push it to `registry.home.arpa`.",
     "proof": "`docker manifest inspect` lists both, and the app runs on hester and on a VM.",
     "prep": [
      "edge:multiarch",
      "docker:images",
      "docker:dockerfile"
     ]
    }
   ]
  },
  {
   "id": "mdm",
   "title": "Devices (Hester MDM)",
   "part": 2,
   "aws": "",
   "why": "Hester plays Apple: a push service, an MDM server and an ownership directory, with VMs and containers as devices.",
   "file": "data/mdm.json",
   "skills": [
    {
     "id": "md-stack",
     "title": "Three services on hester",
     "do": "Run Push, MDM and the ownership directory as containers on hester with Docker Compose and TLS from your CA.",
     "proof": "`curl https://mdm.home.arpa/health` from a lab VM returns OK over a certificate your CA signed.",
     "prep": [
      "docker:compose",
      "net:http",
      "docker:run"
     ]
    },
    {
     "id": "md-enrol",
     "title": "Automated enrolment",
     "do": "Register a VM's serial in the directory; on first boot its agent asks the directory, enrols and gets a certificate.",
     "proof": "Re-clone the VM and it appears in MDM's device list within a minute, with no manual step.",
     "prep": [
      "net:http",
      "go:basics"
     ]
    },
    {
     "id": "md-command",
     "title": "Run one command",
     "do": "Queue `uptime` for one device; its agent checks in over HTTPS with its certificate, runs it and posts the result.",
     "proof": "MDM shows the command Acknowledged with its output; a failing command shows Error with its exit code.",
     "prep": [
      "go:basics",
      "go:errors"
     ]
    },
    {
     "id": "md-push",
     "title": "Push nudge",
     "do": "Agents hold a connection to Push with their push token; MDM nudges the token and the device checks in.",
     "proof": "With polling turned off, a queued command finishes within 5 seconds.",
     "prep": [
      "go:concurrency",
      "net:tcp"
     ]
    },
    {
     "id": "md-fleet",
     "title": "Fleet groups",
     "do": "Build the agent for amd64 and arm64, enrol containers on huang and VMs on both hosts, and group them.",
     "proof": "A command to group `haligtree` reaches only its devices, and MDM shows each device's status.",
     "prep": [
      "edge:multiarch",
      "go:tooling",
      "edge:arm"
     ]
    },
    {
     "id": "md-signed",
     "title": "Signed commands",
     "do": "MDM signs each command with a key kept in SOPS; agents check the signature before running anything.",
     "proof": "A command with one byte changed is refused, and MDM shows Error with the reason.",
     "prep": [
      "iac:secrets",
      "go:errors"
     ]
    },
    {
     "id": "md-history",
     "title": "History and audit",
     "do": "Ship MDM's command log to Loki: who queued it, which devices, each status and a hash of the output.",
     "proof": "In Grafana, find every command sent to huang's containers last week and its result.",
     "prep": [
      "obs:logs"
     ]
    },
    {
     "id": "md-compare",
     "title": "Compare with NanoMDM",
     "do": "Run NanoMDM in a container on hester and list what it does that yours doesn't, and the reverse.",
     "proof": "A runbook note lists three ideas to adopt from NanoMDM and one choice you'd keep.",
     "prep": [
      "go:types",
      "go:basics"
     ]
    }
   ]
  },
  {
   "id": "cronjobs",
   "title": "Cronjobs",
   "part": "code",
   "aws": "EventBridge Scheduler, ECS scheduled tasks",
   "file": "",
   "why": "Work that runs on a schedule and exits. Go for the job itself, Kubernetes to run it, alerts to know when it breaks.",
   "skills": [
    {
     "id": "cj-manifest",
     "title": "Schedule it",
     "do": "Write a CronJob that runs your job image nightly, with concurrencyPolicy Forbid, a history limit and a deadline.",
     "proof": "`kubectl create job --from=cronjob/nightly manual-1` runs to Completed, and a second one started during a run is skipped.",
     "prep": [
      "k8s:cronjob",
      "shell:control"
     ]
    },
    {
     "id": "cj-binary",
     "title": "A job that exits cleanly",
     "do": "Build a Go binary that does one unit of work, logs a summary and exits 0 on success or 1 on failure.",
     "proof": "`echo $?` prints 0 normally and 1 with the database stopped, and the pod shows Completed or Error to match.",
     "prep": [
      "go:cron",
      "go:errors",
      "go:basics"
     ]
    },
    {
     "id": "cj-idem",
     "title": "Safe to run twice",
     "do": "Give the job a --date flag and make it idempotent, so a retry or a backfill never double-counts.",
     "proof": "Running the same date twice leaves the data identical, and a backfill for last week works.",
     "prep": [
      "go:cron",
      "go:tooling"
     ]
    },
    {
     "id": "cj-signals",
     "title": "Stops on SIGTERM",
     "do": "Pass a context from signal.NotifyContext through the work, so a terminating pod stops cleanly.",
     "proof": "`kubectl delete pod` mid-run logs a clean stop within the grace period, with no half-written output.",
     "prep": [
      "go:cron",
      "go:concurrency"
     ]
    },
    {
     "id": "cj-retry",
     "title": "Retry without hammering",
     "do": "Retry a flaky dependency with exponential backoff and a cap, and let backoffLimit handle the rest.",
     "proof": "With the dependency down, the log shows doubling gaps, then the pod exits 1 and the Job retries.",
     "prep": [
      "go:cron"
     ]
    },
    {
     "id": "cj-alert",
     "title": "Know when it fails or goes missing",
     "do": "Alert on failed Jobs and on a CronJob that has not succeeded recently.",
     "proof": "A job forced to fail fires an alert within two minutes, and a suspended CronJob fires the missed-run alert.",
     "prep": [
      "obs:alerts",
      "obs:metrics",
      "k8s:cronjob"
     ]
    },
    {
     "id": "cj-java",
     "title": "Scheduled work inside a service",
     "do": "Know when a Spring @Scheduled method is fine and when it should be a CronJob.",
     "proof": "You can say why a @Scheduled job runs three times in a 3-replica Deployment, and two ways to fix it.",
     "prep": [
      "java:spring"
     ]
    }
   ]
  },
  {
   "id": "flink",
   "title": "Flink jobs",
   "part": "code",
   "aws": "Managed Service for Apache Flink",
   "file": "",
   "why": "Stateful stream processing on Kafka. Java for the job, Kafka for the data, Kubernetes for running it.",
   "skills": [
    {
     "id": "fl-pipeline",
     "title": "Kafka in, Kafka out",
     "do": "Write a DataStream job that reads one topic, transforms the records and writes another topic.",
     "proof": "Records produced to the input topic appear transformed on the output topic.",
     "prep": [
      "java:flink",
      "java:kafka",
      "java:build"
     ]
    },
    {
     "id": "fl-eventtime",
     "title": "Event time and watermarks",
     "do": "Use event time with bounded out-of-orderness and a tumbling window.",
     "proof": "Events sent out of order inside the bound land in the right window, and later ones go to the late path.",
     "prep": [
      "java:flink"
     ]
    },
    {
     "id": "fl-state",
     "title": "Keyed state",
     "do": "Count events per key with ValueState in a KeyedProcessFunction.",
     "proof": "Counts are right per key, and survive a restart from a savepoint.",
     "prep": [
      "java:flink"
     ]
    },
    {
     "id": "fl-snap",
     "title": "Checkpoints and savepoints",
     "do": "Turn on checkpointing, set uids on operators, take a savepoint, and restore from it.",
     "proof": "Stop with a savepoint, start with `-s`, and the job resumes from the same offsets and state.",
     "prep": [
      "java:flinkops",
      "java:flink"
     ]
    },
    {
     "id": "fl-eos",
     "title": "Exactly-once to Kafka",
     "do": "Use a transactional Kafka sink and read_committed consumers downstream.",
     "proof": "Killing a TaskManager mid-run produces no duplicate records in the output topic.",
     "prep": [
      "java:flink",
      "java:kafka"
     ]
    },
    {
     "id": "fl-deploy",
     "title": "Deploy on Kubernetes",
     "do": "Run the job as a FlinkDeployment under the Flink Kubernetes Operator, and upgrade it with the savepoint upgrade mode.",
     "proof": "`kubectl get flinkdeployment` shows the job RUNNING after an upgrade, with state kept.",
     "prep": [
      "java:flinkops",
      "k8s:kubectl",
      "k8s:workloads"
     ]
    },
    {
     "id": "fl-observe",
     "title": "Watch it",
     "do": "Export job metrics, then watch checkpoint duration, backpressure and consumer lag.",
     "proof": "You can name which metric moves first when the sink slows down.",
     "prep": [
      "obs:metrics",
      "java:flinkops",
      "java:kafka"
     ]
    }
   ]
  },
  {
   "id": "services",
   "title": "Services",
   "part": "code",
   "aws": "ECS, EKS services",
   "file": "",
   "why": "Long-running Java services that serve HTTP and consume Kafka, and that Kubernetes can start, probe and stop safely.",
   "skills": [
    {
     "id": "sv-rest",
     "title": "A REST service",
     "do": "Build a Spring Boot service with GET and POST endpoints, validated bodies and clear error responses.",
     "proof": "`curl` returns JSON for a good call and 400 with a message for a bad one.",
     "prep": [
      "java:spring",
      "java:basics"
     ]
    },
    {
     "id": "sv-kafka",
     "title": "Consume and produce",
     "do": "Read a topic with @KafkaListener, write another with KafkaTemplate, and make the handler idempotent.",
     "proof": "Replaying the topic from the start leaves the results unchanged.",
     "prep": [
      "java:kafka",
      "java:spring"
     ]
    },
    {
     "id": "sv-dlt",
     "title": "Park the poison message",
     "do": "Send a record that keeps failing to a dead-letter topic after a few retries.",
     "proof": "A malformed record lands in the dead-letter topic and the consumer keeps going.",
     "prep": [
      "java:kafka"
     ]
    },
    {
     "id": "sv-probes",
     "title": "Config and probes",
     "do": "Keep config in application.yml and environment variables, and expose liveness and readiness probes.",
     "proof": "The readiness endpoint reports DOWN while a dependency is down, and the pod leaves the Service.",
     "prep": [
      "java:spring",
      "k8s:objects",
      "k8s:debug"
     ]
    },
    {
     "id": "sv-shutdown",
     "title": "Graceful shutdown",
     "do": "Turn on graceful shutdown and close the Kafka consumer cleanly.",
     "proof": "A rolling update drops no requests, and the consumer group rebalances once.",
     "prep": [
      "java:spring",
      "java:kafka",
      "k8s:workloads"
     ]
    },
    {
     "id": "sv-test",
     "title": "Test it",
     "do": "Test the web layer with MockMvc and the downstream calls with WireMock.",
     "proof": "The tests pass offline, and fail when a stub returns an error.",
     "prep": [
      "java:test"
     ]
    },
    {
     "id": "sv-container",
     "title": "Run it in a container",
     "do": "Package the jar in an image with the JVM sized from container memory.",
     "proof": "The pod stays under its memory limit under load, with no OOMKilled.",
     "prep": [
      "java:build",
      "docker:dockerfile",
      "k8s:scheduling"
     ]
    }
   ]
  },
  {
   "id": "bffs",
   "title": "BFFs",
   "part": "code",
   "aws": "API Gateway, AppSync",
   "file": "",
   "why": "Go services that shape several backends into one answer for one client, with deadlines, partial failure and contract tests.",
   "skills": [
    {
     "id": "bf-handler",
     "title": "Handlers and routing",
     "do": "Write a Go BFF with a ServeMux, path values, JSON in and out, and middleware for logging.",
     "proof": "`curl /orders/1` returns the shaped JSON, and bad input returns 400.",
     "prep": [
      "go:bff",
      "go:basics"
     ]
    },
    {
     "id": "bf-fanout",
     "title": "Fan out with deadlines",
     "do": "Call two or three backends in parallel with errgroup and a shared deadline, then merge the results.",
     "proof": "Total latency is close to the slowest backend, not the sum, and cancelling the request cancels the calls.",
     "prep": [
      "go:bff",
      "go:concurrency"
     ]
    },
    {
     "id": "bf-partial",
     "title": "Survive a slow backend",
     "do": "Set client timeouts, and return a degraded response when an optional backend fails.",
     "proof": "A backend delayed past the timeout gives a fast response with that part marked unavailable.",
     "prep": [
      "go:bff",
      "net:http"
     ]
    },
    {
     "id": "bf-stub",
     "title": "Stub the backends",
     "do": "Run WireMock as the downstream services, with stubs in mappings files and a reset between tests.",
     "proof": "The BFF runs against WireMock with no real service, and unmatched requests show up in the admin API.",
     "prep": [
      "python:wiremock"
     ]
    },
    {
     "id": "bf-behave",
     "title": "Contract tests with behave",
     "do": "Write behave features that call the BFF while WireMock plays the backends.",
     "proof": "`behave --tags=@bff` passes, and fails when you remove a stub or change a field.",
     "prep": [
      "python:behave",
      "python:wiremock"
     ]
    },
    {
     "id": "bf-faults",
     "title": "Break it on purpose",
     "do": "Use WireMock delays and faults to prove the timeouts, retries and degraded responses.",
     "proof": "Each fault gives the status and body your feature says it should: 502, 504 or degraded 200.",
     "prep": [
      "python:wiremock",
      "go:bff",
      "net:http"
     ]
    },
    {
     "id": "bf-observe",
     "title": "Metrics and logs",
     "do": "Expose /metrics and log structured lines with a request id.",
     "proof": "You can find one slow request in the logs and its latency in Grafana.",
     "prep": [
      "go:bff",
      "obs:metrics",
      "obs:logs"
     ]
    },
    {
     "id": "bf-ship",
     "title": "Ship it",
     "do": "Build a static binary, a minimal image and a Deployment with probes and limits.",
     "proof": "The image is small, the pod is Ready, and a rolling update drops no requests.",
     "prep": [
      "go:cron",
      "go:tooling",
      "docker:dockerfile",
      "k8s:workloads"
     ]
    }
   ]
  },
  {
   "id": "security",
   "title": "Security",
   "part": "side",
   "aws": "IAM and security groups",
   "why": "Keys, firewalls and least privilege, applied everywhere.",
   "file": "data/security.json",
   "skills": [
    {
     "id": "sec-ssh",
     "title": "SSH keys only",
     "do": "Install your key on every machine and set `PasswordAuthentication no`.",
     "proof": "`ssh -o PubkeyAuthentication=no` to any machine is refused.",
     "prep": [
      "sec:ssh",
      "shell:vars"
     ]
    },
    {
     "id": "sec-fw",
     "title": "Per-VM firewall",
     "do": "Turn on the Proxmox firewall and allow only the ports each VM needs.",
     "proof": "`nmap` from one VM shows only the allowed ports on another.",
     "prep": [
      "sec:firewall",
      "net:ports"
     ]
    },
    {
     "id": "sec-least",
     "title": "Least privilege",
     "do": "Give each tool its own user or token with only the rights it needs.",
     "proof": "A list of credentials, each with its rights and owner, and no shared root.",
     "prep": [
      "sec:ssh",
      "linux:perms"
     ]
    },
    {
     "id": "sec-pods",
     "title": "Pod guardrails",
     "do": "Label app namespaces to enforce Pod Security `restricted`, and turn off unneeded service account tokens.",
     "proof": "`kubectl apply` of a privileged pod in an app namespace is refused.",
     "prep": [
      "sec:pods"
     ]
    },
    {
     "id": "sec-podnet",
     "title": "Encrypted pod traffic",
     "do": "Switch flannel's backend to `wireguard-native` on every k3s server and agent.",
     "proof": "`tcpdump` between the hosts shows UDP 51820 and no VXLAN on port 8472.",
     "prep": [
      "sec:pods",
      "net:tcp"
     ]
    }
   ]
  },
  {
   "id": "privacy",
   "title": "Privacy",
   "part": "side",
   "aws": "Client VPN and DNS Firewall",
   "why": "One door in, and a view of what goes out.",
   "file": "data/privacy.json",
   "skills": [
    {
     "id": "pr-dns",
     "title": "DNS filtering",
     "do": "Run Pi-hole or AdGuard Home on hester with your `home.arpa` records, handed out by DHCP.",
     "proof": "A known ad domain resolves to `0.0.0.0`, and the query log shows each device.",
     "prep": [
      "net:dns"
     ]
    },
    {
     "id": "pr-vpn",
     "title": "WireGuard VPN",
     "do": "Run WireGuard so you can reach the lab remotely without exposing its services.",
     "proof": "On mobile data, `ssh highlander.home.arpa` works through the tunnel.",
     "prep": [
      "sec:vpn"
     ]
    },
    {
     "id": "pr-exposure",
     "title": "Nothing else exposed",
     "do": "Remove unused port forwards and turn off UPnP on erdtree.",
     "proof": "An external scan of your public IP finds only the WireGuard port.",
     "prep": [
      "sec:firewall",
      "sec:vpn",
      "net:ports"
     ]
    },
    {
     "id": "pr-dns-backup",
     "title": "DNS fallback",
     "do": "Run a second Pi-hole or AdGuard Home on a VM, sync its settings, and hand out both.",
     "proof": "With hester powered off, `dig app.home.arpa` and a public name both answer.",
     "prep": [
      "net:dns"
     ]
    }
   ]
  },
  {
   "id": "upkeep",
   "title": "Upkeep",
   "part": "side",
   "aws": "Systems Manager",
   "why": "Notes, config backups and patching without downtime.",
   "file": "data/upkeep.json",
   "skills": [
    {
     "id": "up-notes",
     "title": "Runbook",
     "do": "Keep a changelog and a runbook: what changed, why, and how to undo it.",
     "proof": "Your friend rebuilds one VM using only the runbook.",
     "prep": [
      "git:basics",
      "git:undo",
      "shell:redirect"
     ]
    },
    {
     "id": "up-config",
     "title": "Config backups",
     "do": "Back up `/etc/pve` and `k3s etcd-snapshot` output to the NAS on a schedule.",
     "proof": "You restore the cluster state on a spare VM.",
     "prep": [
      "stor:backup",
      "pve:backup"
     ]
    },
    {
     "id": "up-upgrade",
     "title": "Upgrade drill",
     "do": "Drain a worker, update and reboot its host, then uncordon it.",
     "proof": "A `curl` loop against the app shows no errors during the drill.",
     "prep": [
      "k8s:cluster",
      "k8s:scheduling",
      "shell:control"
     ]
    }
   ]
  },
  {
   "id": "watch",
   "title": "Watch",
   "part": "side",
   "aws": "CloudWatch Logs and CloudTrail",
   "why": "Logs off every machine and alerts on your phone, so the Age of Stars view can catch attacks.",
   "file": "data/watch.json",
   "skills": [
    {
     "id": "wt-logs",
     "title": "Central logs",
     "do": "Run Loki with 7-day retention and a 1 GB memory limit, plus Alloy on every machine.",
     "proof": "In Grafana, `{host=\"haligtree\"}` shows sshd lines from the last minute.",
     "prep": [
      "obs:logs",
      "linux:text"
     ]
    },
    {
     "id": "wt-audit",
     "title": "Audit trail",
     "do": "Turn on the k3s API audit log at `Metadata` level, and ship it with Proxmox and sshd logs to Loki.",
     "proof": "`kubectl get secrets -A` shows up in Loki within a minute, with your user name.",
     "prep": [
      "obs:logs",
      "k8s:components"
     ]
    },
    {
     "id": "wt-page",
     "title": "Alerts reach you",
     "do": "Route Alertmanager and Loki's alert rules to a push app on your phone, such as a self-hosted ntfy.",
     "proof": "`amtool alert add test` makes your phone buzz within a minute.",
     "prep": [
      "obs:alerts"
     ]
    }
   ]
  }
 ],
 "bosses": [
  {
   "id": "boss-1",
   "title": "Phase 1 boss: Pull the plug",
   "phase": 1,
   "do": "Run the app from git, with data in S3, spread over both hosts; then power off haligtree.",
   "proof": "A `curl` loop against `https://app.home.arpa` shows under 60 seconds of errors, and Grafana shows the drop."
  },
  {
   "id": "boss-2",
   "title": "Phase 2 boss: Lose any machine",
   "phase": 2,
   "do": "Run the app and `llm.home.arpa`, then power off each of the four machines in turn.",
   "proof": "Losing either host leaves `kubectl`, `pvecm` and the app working; losing huang stops only `llm.home.arpa`."
  },
  {
   "id": "boss-hester",
   "title": "Device boss: Hester Falls",
   "phase": 2,
   "do": "Start a rollout to every device, power off hester halfway, then restore it from your backups.",
   "proof": "Within 30 minutes every device reports a status, with no command lost and none run twice."
  }
 ]
};
