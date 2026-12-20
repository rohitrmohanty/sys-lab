// Generated from lands-between-lab skills; `prep` lists the SysLab topics ("deck:tag") each skill needs. Part III skills are written by hand.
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
     ],
     "why": "You can't debug a network you haven't written down.",
     "break": "Unplug one device and spot it missing from the client list.",
     "attack": {
      "surface": "low",
      "why": "This table is what an attacker works to build, so keep it out of the repo.",
      "try": "Run `nmap -sn` across the LAN and compare it with your table; expect no unknown hosts.",
      "fix": "Investigate any device you can't name."
     },
     "defend": {
      "signal": "erdtree's syslog records each DHCP lease with the device's MAC address.",
      "alert": "A lease to any MAC address not in your table alerts at once.",
      "respond": "Find the device by its port or Wi-Fi band, and block its MAC until you can name it."
     },
     "aws": "VPC CIDR plan"
    },
    {
     "id": "net-ip",
     "title": "Fixed addresses",
     "do": "Reserve an IP for each host and VM outside the router's DHCP pool.",
     "proof": "After a router reboot, `ip -4 a` on every machine matches your table.",
     "prep": [
      "net:ip"
     ],
     "why": "Clusters find nodes by IP, so a changed lease silently drops a node.",
     "break": "Change one reservation and find what still points at the old IP.",
     "attack": {
      "surface": "low",
      "why": "Predictable IPs only help an attacker who is already on your LAN.",
      "try": "Check erdtree for open Wi-Fi, WPS and live spare wall ports; expect none.",
      "fix": "Control who can join the LAN: a strong Wi-Fi key and no spare open ports."
     },
     "defend": {
      "signal": "erdtree's syslog records each Wi-Fi join and any WPS attempt.",
      "alert": "Any WPS attempt, or a device joining that isn't in your table, alerts.",
      "respond": "Change the Wi-Fi key, turn WPS off, and check every device that joined."
     },
     "aws": "Fixed private IP"
    },
    {
     "id": "net-dns",
     "title": "Names, not numbers",
     "do": "Give every machine a `home.arpa` name in erdtree's DNS or in `/etc/hosts`.",
     "proof": "`ping haligtree.home.arpa` works from every host and VM.",
     "prep": [
      "net:dns",
      "net:tools"
     ],
     "why": "Configs that use names survive re-addressing, and Kubernetes depends on DNS.",
     "break": "Delete one entry and note which tool fails first.",
     "attack": {
      "surface": "high",
      "why": "A resolver confirms which names exist, and a forged answer redirects traffic.",
      "try": "Ask erdtree for a zone transfer and for guessed names such as `nas.home.arpa`; expect the transfer refused.",
      "fix": "Refuse zone transfers and answer DNS on the LAN side only."
     },
     "defend": {
      "signal": "erdtree's DNS log records zone transfer requests and lookups for names that don't exist.",
      "alert": "Any zone transfer request, or 50 failed lookups from one client in a minute, alerts.",
      "respond": "Look up the client in your table; a lab VM guessing names should be isolated and checked."
     },
     "aws": "Route 53 private hosted zone"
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
     ],
     "why": "Once a bridge is a virtual switch in your head, VLANs, firewalls and pod networks follow.",
     "break": "Attach a VM to a bridge with no physical port and test what it reaches.",
     "attack": {
      "surface": "high",
      "why": "VMs on one bridge share a segment, so a compromised VM can sniff or spoof its neighbours.",
      "try": "From one VM, take a neighbour's IP; expect the bridge to drop its traffic.",
      "fix": "Turn on the Proxmox firewall's MAC and IP filter."
     },
     "defend": {
      "signal": "The Proxmox firewall logs packets it drops from a VM using an IP that isn't its own.",
      "alert": "Any such drop alerts, since a VM never borrows a neighbour's IP by accident.",
      "respond": "Turn off the VM's network in Proxmox and snapshot it to examine later."
     },
     "aws": "Subnet and network interface"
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
     ],
     "why": "It turns availability zone into numbers: same-host traffic never touches erdtree.",
     "break": "Repeat while a video streams on the network.",
     "attack": {
      "surface": "none",
      "why": "A read-only measurement: it sends ordinary packets and opens nothing new."
     },
     "aws": "Cross-AZ latency"
    },
    {
     "id": "net-vlan",
     "title": "Isolated lab network",
     "do": "Put the lab on its own VLAN or behind an OPNsense VM.",
     "proof": "A lab VM cannot ping your laptop, and only the routes you allowed work.",
     "prep": [
      "net:ip",
      "sec:firewall"
     ],
     "why": "Segmentation is what a VPC is: a separate network with controlled doors.",
     "break": "Add one allow rule at a time and test what each one opens.",
     "attack": {
      "surface": "high",
      "why": "Every allow rule is a door, and misconfigured rules are how segmentation fails.",
      "try": "From the lab, scan the home LAN; expect only the paths you allowed.",
      "fix": "Deny by default and add narrow allows."
     },
     "defend": {
      "signal": "The firewall logs each connection it denies from the lab to the home LAN.",
      "alert": "More than 20 denied lab-to-home connections in 5 minutes alerts.",
      "respond": "Find the source VM, cut its network, and check what it was trying to reach."
     },
     "aws": "VPC with private subnets"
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
     ],
     "why": "Every later skill runs on these two machines, and both must take updates.",
     "break": "Re-enable the enterprise repository and read the error.",
     "attack": {
      "surface": "high",
      "why": "Whoever controls the hypervisor controls every VM on it.",
      "try": "From a lab VM, check the host's port 8006 and SSH; expect both to time out.",
      "fix": "Allow 8006 and SSH on the hosts only from your admin machine, with two-factor login."
     },
     "defend": {
      "signal": "Proxmox logs every web login, failed or not, as `pvedaemon` lines in the journal.",
      "alert": "Any failed login, or a login from anywhere but your admin machine, alerts at once.",
      "respond": "If the source is a lab VM, treat it as compromised and change your Proxmox password."
     }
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
     ],
     "why": "Identical machines in seconds is the difference between pets and cattle.",
     "break": "Change the template and confirm that older clones are unaffected.",
     "attack": {
      "surface": "low",
      "why": "Anything left in the template, such as keys or shell history, is copied into every clone.",
      "try": "Clone it and search for keys, history and saved passwords; expect none.",
      "fix": "Clean it before converting, and inject keys through cloud-init."
     },
     "defend": {
      "signal": "sshd logs the fingerprint of the key behind each login.",
      "alert": "A login with a key that isn't in your list of known fingerprints alerts.",
      "respond": "Remove that key from the template and every clone, then rebuild the clones."
     },
     "aws": "AMI and EC2 user data"
    },
    {
     "id": "pve-backup",
     "title": "Snapshot and backup",
     "do": "Snapshot a VM, break it and roll back; then back it up and restore it.",
     "proof": "The rollback undoes your change, and the restored VM boots.",
     "prep": [
      "pve:backup"
     ],
     "why": "A snapshot is an undo on the same disk; a backup survives losing the disk.",
     "break": "Delete a file, then recover it once from each.",
     "attack": {
      "surface": "low",
      "why": "A backup holds the whole machine, secrets included.",
      "try": "From a lab VM, try to read the backup storage; expect access denied.",
      "fix": "Restrict access and encrypt backups that leave the host."
     },
     "defend": {
      "signal": "The NAS logs every connection to the backup storage, with the client's IP.",
      "alert": "Any access to backup storage from something other than the Proxmox hosts alerts.",
      "respond": "Block that client on the NAS and check whether backups were read or copied."
     },
     "aws": "EBS snapshots and AWS Backup"
    },
    {
     "id": "pve-vms",
     "title": "Four lab VMs",
     "do": "Clone two VMs per host from the template, each with its own name, IP and key.",
     "proof": "`qm list` shows two VMs per host, and `ssh <name>.home.arpa` reaches each one.",
     "prep": [
      "pve:vm",
      "net:dns"
     ],
     "why": "Rebuilding a VM becomes a clone, not an afternoon.",
     "break": "Delete one VM, recreate it and time the rebuild.",
     "attack": {
      "surface": "low",
      "why": "Clones share their software, so one flaw exists four times.",
      "try": "Compare SSH host keys and `/etc/machine-id` across the clones; expect every one to differ.",
      "fix": "Regenerate host keys and machine IDs on first boot."
     },
     "defend": {
      "signal": "SSH warns `REMOTE HOST IDENTIFICATION HAS CHANGED` when a known host's key changes.",
      "alert": "Treat that warning as an alert, and never clear it with `ssh-keygen -R` before checking.",
      "respond": "Compare the host key from the Proxmox console; a mismatch means something else answered."
     },
     "aws": "Instances launched from an AMI"
    },
    {
     "id": "pve-move",
     "title": "Move a VM across hosts",
     "do": "Restore a highlander backup on haligtree.",
     "proof": "The VM boots on haligtree and keeps its IP.",
     "prep": [
      "pve:backup",
      "pve:vm"
     ],
     "why": "Until the hosts are clustered in Phase 2, this is how a workload changes zone.",
     "break": "Start both copies at once and watch the IP clash.",
     "attack": {
      "surface": "low",
      "why": "The whole disk crosses the network and is readable on an untrusted path.",
      "try": "Capture the transfer with `tcpdump`; expect only encrypted SSH traffic.",
      "fix": "Move backups only over SSH or a trusted wired path."
     },
     "defend": {
      "signal": "Sniffing is silent, so watch for what it needs: a new device on the LAN.",
      "alert": "Any new MAC address alerts, through the same rule as Map the network.",
      "respond": "Find and remove the device, then assume anything sent in the clear was read."
     }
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
     ],
     "why": "Every storage choice depends on what the NAS can serve.",
     "break": "Reboot the NAS and note which services notice.",
     "attack": {
      "surface": "high",
      "why": "NAS boxes often run old firmware with guest shares left open.",
      "try": "List the shares and try each one without logging in; expect every one refused.",
      "fix": "Disable guest access and update the firmware."
     },
     "defend": {
      "signal": "The NAS logs SMB and NFS sessions, including guest and failed logins.",
      "alert": "Any guest session, or 5 failed logins in a minute, alerts.",
      "respond": "Turn off the account or share it used, then check which files it opened."
     }
    },
    {
     "id": "st-s3",
     "title": "S3 on the NAS",
     "do": "Turn on the NAS's S3 service, or run Garage or MinIO, then create a bucket and a key.",
     "proof": "`aws s3 cp` with `--endpoint-url` uploads a file, and `aws s3 ls` lists it.",
     "prep": [
      "stor:s3"
     ],
     "why": "S3 is an API, not a disk: apps store objects without mounting anything.",
     "break": "Upload with a read-only key and read the error.",
     "attack": {
      "surface": "high",
      "why": "A bucket is protected only by its policy and its keys.",
      "try": "List the bucket with no credentials; expect access denied.",
      "fix": "Keep buckets private and give each app its own limited key."
     },
     "defend": {
      "signal": "The S3 service's access log records anonymous and denied requests.",
      "alert": "Any anonymous request, or a burst of `AccessDenied`, alerts.",
      "respond": "Check the bucket policy, and rotate the key if the denied requests used one."
     },
     "aws": "S3"
    },
    {
     "id": "st-nfs",
     "title": "NFS share",
     "do": "Export an NFS share from the NAS and mount it on two VMs.",
     "proof": "A file written on one VM appears on the other.",
     "prep": [
      "stor:nfs"
     ],
     "why": "A block disk belongs to one machine; a share serves many.",
     "break": "Disconnect the NAS while the share is mounted and see what hangs.",
     "attack": {
      "surface": "high",
      "why": "NFS trusts the client's IP and the user ID it claims.",
      "try": "From an allowed VM, mount another app's export as its UID; expect the mount refused.",
      "fix": "Allow only lab IPs, map root to nobody, and give each app its own export."
     },
     "defend": {
      "signal": "The NAS logs `refused mount request` with the client's IP and the export.",
      "alert": "Any refused mount alerts, since lab apps never ask for the wrong export.",
      "respond": "Find the VM by its IP and check what else it tried to reach."
     },
     "aws": "EFS"
    },
    {
     "id": "st-pv",
     "title": "Persistent volumes",
     "do": "Install an NFS provisioner and give a pod a PersistentVolumeClaim.",
     "proof": "A file survives deleting the pod, even when the new pod runs on the other host.",
     "prep": [
      "stor:nfs",
      "k8s:workloads"
     ],
     "why": "Pods are disposable; their data must not be.",
     "break": "Delete the claim and see what happens to the data.",
     "attack": {
      "surface": "low",
      "why": "Volumes on one export may be readable by other pods.",
      "try": "Mount the export directly from a pod; expect Pod Security to refuse the pod.",
      "fix": "Enforce Pod Security `restricted` so pods can only reach storage through their claims."
     },
     "defend": {
      "signal": "The audit log records each Pod Security denial with the user and namespace.",
      "alert": "Any Pod Security denial in an app namespace alerts.",
      "respond": "Find who tried to create the pod and why; a leaked deploy token is a common cause."
     },
     "aws": "EBS volumes for pods"
    },
    {
     "id": "st-backup",
     "title": "Backups to the NAS",
     "do": "Schedule Proxmox backups to the NAS and restore one.",
     "proof": "A VM restored from the NAS boots on the other host.",
     "prep": [
      "pve:backup",
      "stor:backup"
     ],
     "why": "A backup on the same disk dies with the disk.",
     "break": "Delete a VM and restore it from last night's backup.",
     "attack": {
      "surface": "high",
      "why": "The NAS now holds every machine, which makes it the richest target.",
      "try": "From a lab VM, mount the backup share and delete a file; expect the mount refused.",
      "fix": "Export backups only to the Proxmox hosts, and keep NAS snapshots or an offline copy."
     },
     "defend": {
      "signal": "The NAS logs mounts of the backup share and deletions on it.",
      "alert": "A mount from outside the Proxmox hosts, or a deletion you didn't schedule, alerts.",
      "respond": "Cut the client off, check the NAS snapshots, and restore anything deleted."
     },
     "aws": "AWS Backup"
    },
    {
     "id": "st-app-s3",
     "title": "App data in S3",
     "do": "Give the app its own bucket key as a Secret, and store its uploads in the bucket.",
     "proof": "A file uploaded through the app appears in `aws s3 ls` and survives deleting every pod.",
     "prep": [
      "stor:s3",
      "iac:secrets"
     ],
     "why": "The Phase 1 boss keeps app data in S3, so the app must actually use the bucket.",
     "break": "Stop the S3 service and see how the app reports the error.",
     "attack": {
      "surface": "high",
      "why": "Anyone holding the app's key can reach every object that key allows.",
      "try": "Use the app's key to list a different bucket; expect access denied.",
      "fix": "Scope each app's key to its own bucket."
     },
     "defend": {
      "signal": "The S3 access log shows `AccessDenied` when a key reaches for another bucket.",
      "alert": "Any denied request from an app's key alerts, since a working app never hits one.",
      "respond": "Rotate that app's key, then look for the compromise in the app that used it."
     },
     "aws": "S3 from an application"
    },
    {
     "id": "st-offsite",
     "title": "Offsite copy",
     "do": "Copy the NAS backups nightly to a cloud bucket with restic or rclone, encrypted before upload.",
     "proof": "`restic snapshots` lists last night's copy, and a VM restored from the cloud boots.",
     "prep": [
      "stor:backup"
     ],
     "why": "Backups on the NAS die with the NAS, in a fire, a flood or a theft.",
     "break": "Unplug the NAS and restore one VM using only the cloud copy.",
     "attack": {
      "surface": "high",
      "why": "A cloud key stored on the NAS lets an intruder delete your last copy too.",
      "try": "With the NAS's key, try to delete an old snapshot; expect it refused.",
      "fix": "Use an append-only key or the bucket's object lock."
     },
     "defend": {
      "signal": "The cloud bucket logs delete calls, and restic records each nightly copy.",
      "alert": "Any denied delete, or a nightly copy that didn't run, alerts.",
      "respond": "Rotate the NAS's cloud key from another machine, then check the object lock held."
     },
     "aws": "S3 cross-region replication"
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
     ],
     "why": "The control plane holds all cluster state; everything else depends on it.",
     "break": "Stop k3s and note what fails and what keeps running.",
     "attack": {
      "surface": "high",
      "why": "The API controls everything, and a kubeconfig file is as powerful as root.",
      "try": "Check `k3s.yaml` permissions and find every kubeconfig copy; expect mode 600 and no stray copies.",
      "fix": "Keep 6443 LAN-only, the kubeconfig at mode 600, and no stray copies."
     },
     "defend": {
      "signal": "The audit log records every API request with its user and source IP.",
      "alert": "Any request from an IP that isn't a node or your admin machine alerts.",
      "respond": "Revoke the credential that made it; for the admin kubeconfig, rotate the k3s certificates."
     },
     "aws": "EKS control plane"
    },
    {
     "id": "k8s-workers",
     "title": "Workers on both hosts",
     "do": "Join the other three VMs as k3s agents.",
     "proof": "`kubectl get nodes -o wide` shows four Ready nodes, two per host.",
     "prep": [
      "k8s:k3s",
      "k8s:kubectl"
     ],
     "why": "Workers run the apps, and spanning both hosts makes failure tests real.",
     "break": "Join a node with a wrong clock and read the error.",
     "attack": {
      "surface": "high",
      "why": "A leaked join token lets anyone plant a rogue node.",
      "try": "Find every copy of the join token; expect only the root-only file and Ansible Vault.",
      "fix": "Restrict the token file, keep it in Ansible Vault, and rotate it after joining."
     },
     "defend": {
      "signal": "A new Node shows up in the audit log and in kube-state-metrics.",
      "alert": "Any node joining that isn't on your list of names alerts.",
      "respond": "Cordon and delete the node, then rotate the join token."
     },
     "aws": "EKS worker nodes"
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
     ],
     "why": "Deployments and Services are the vocabulary every later manifest uses.",
     "break": "Scale to zero replicas and see what the Service returns.",
     "attack": {
      "surface": "high",
      "why": "Each exposed Service is a door, easily opened to the whole LAN by mistake.",
      "try": "List every Service of type NodePort or LoadBalancer; expect only the ingress.",
      "fix": "Default to ClusterIP and expose apps only through the ingress."
     },
     "defend": {
      "signal": "kube-state-metrics lists every Service by type, and the audit log records who made it.",
      "alert": "Any NodePort or LoadBalancer Service other than the ingress alerts.",
      "respond": "Switch it back to ClusterIP and find out who created it."
     },
     "aws": "ECS or EKS service"
    },
    {
     "id": "k8s-limits",
     "title": "Requests and limits",
     "do": "Set CPU and memory requests and limits on every workload.",
     "proof": "Total memory requests across the cluster stay under 9 GB, which one host's two VMs can carry.",
     "prep": [
      "k8s:scheduling"
     ],
     "why": "When one host dies, its pods move to the other host's two VMs, so everything must fit there.",
     "break": "Exceed a memory limit and watch the pod get OOMKilled.",
     "attack": {
      "surface": "low",
      "why": "Without limits, one compromised pod can starve the whole node.",
      "try": "Run a pod with no limits and stress it; expect the LimitRange to cap it.",
      "fix": "Add a LimitRange so every namespace gets defaults."
     },
     "defend": {
      "signal": "kube-state-metrics shows pods pinned at their CPU or memory limit.",
      "alert": "A pod at its limit for 10 minutes, or killed for memory, alerts.",
      "respond": "Check what the pod is doing; a crypto miner inside a web app looks exactly like this."
     },
     "aws": "Instance sizing"
    },
    {
     "id": "k8s-spread",
     "title": "Spread across hosts",
     "do": "Label nodes with `topology.kubernetes.io/zone` per host and add a topology spread constraint.",
     "proof": "`kubectl get pods -o wide` shows replicas on both hosts.",
     "prep": [
      "k8s:scheduling"
     ],
     "why": "Replicas on one host fail together.",
     "break": "Remove the constraint and see where the pods land.",
     "attack": {
      "surface": "none",
      "why": "Placement adds no service and no access; it limits outage damage, not attacks."
     },
     "aws": "Multi-AZ deployment"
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
     ],
     "why": "By default Kubernetes waits five minutes before moving pods off a dead node.",
     "break": "Drain a node while a budget allows no disruption and watch the drain wait.",
     "attack": {
      "surface": "low",
      "why": "Anyone who can cut a node off for about a minute can force its pods to move.",
      "try": "Block one worker for 90 seconds, then for 30; expect only the longer block to move pods and alert.",
      "fix": "Alert on NotReady flapping, and find what cuts the node off before raising the timeout."
     },
     "defend": {
      "signal": "kube-state-metrics records each NotReady change, which shows flapping.",
      "alert": "A node going NotReady more than twice in an hour alerts.",
      "respond": "Find what cut the node off: the network, power, or someone on the LAN."
     },
     "aws": "Auto Scaling health check replacement"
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
     ],
     "why": "Everything a cloud does is an API call, and a limited token is the safe start.",
     "break": "Remove one permission and see which call fails.",
     "attack": {
      "surface": "high",
      "why": "A token in a script or repo is a key to the hypervisor.",
      "try": "Check privilege separation is on, and search repos and shell history; expect the token nowhere.",
      "fix": "Keep tokens out of git and rotate them."
     },
     "defend": {
      "signal": "Proxmox's access log records each API call with the token's name and source IP.",
      "alert": "Any use of the token from an IP other than your automation machine alerts.",
      "respond": "Delete the token in Proxmox, make a new one, and find where the old one leaked."
     },
     "aws": "IAM access key"
    },
    {
     "id": "au-tofu",
     "title": "VMs from code",
     "do": "Write an OpenTofu config that clones a VM from the template with cloud-init.",
     "proof": "`tofu apply` creates a reachable VM, and `tofu destroy` removes it.",
     "prep": [
      "iac:tofu",
      "shell:vars"
     ],
     "why": "Code records what exists and can recreate it.",
     "break": "Change the VM in the web UI, then read the next `tofu plan`.",
     "attack": {
      "surface": "low",
      "why": "The state file lists everything you built and can contain secrets.",
      "try": "Search the state file for passwords and tokens; expect none, or only ciphertext.",
      "fix": "Keep state out of git, or turn on OpenTofu's state encryption."
     },
     "defend": {
      "signal": "Proxmox's task log records each VM created or destroyed, and by which user or token.",
      "alert": "Any VM created or destroyed by anything but OpenTofu's token alerts.",
      "respond": "Check what the change was and rotate the credential that made it."
     },
     "aws": "CloudFormation"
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
     ],
     "why": "The repo becomes the source of truth: reviewed, recorded and reversible.",
     "break": "Edit a Deployment by hand and watch it revert.",
     "attack": {
      "surface": "high",
      "why": "Whoever can push to the repo, or steal your GitHub login, can change the cluster.",
      "try": "Check Flux's deploy key and signature checks; expect read-only and an unsigned commit rejected.",
      "fix": "Use two-factor login, a read-only deploy key, and signed commits that Flux verifies."
     },
     "defend": {
      "signal": "Flux reports a failed signature check when a commit isn't signed by you.",
      "alert": "Flux's notification controller alerts on any failed reconcile within 5 minutes.",
      "respond": "Run `flux suspend`, check who wrote the commit, and rotate your GitHub login if it wasn't you."
     },
     "aws": "CodePipeline"
    },
    {
     "id": "au-ansible",
     "title": "Nodes from code",
     "do": "Write an Ansible playbook that installs k3s on a fresh VM and joins it.",
     "proof": "One run gives a Ready node, and a second run reports `changed=0`.",
     "prep": [
      "iac:ansible",
      "shell:script"
     ],
     "why": "Creating a VM isn't enough; it also has to become a working node.",
     "break": "Run it against a half-configured VM and see whether it recovers.",
     "attack": {
      "surface": "low",
      "why": "Playbooks run as root everywhere, so a tampered one hits every machine.",
      "try": "List who can edit the playbook and which key it uses; expect only you and a dedicated key.",
      "fix": "Review changes in git and use a dedicated key."
     },
     "defend": {
      "signal": "sshd logs each login with its key, so Ansible's key should only arrive from one place.",
      "alert": "Ansible's key logging in from any machine but your control node alerts.",
      "respond": "Remove that key from every node's `authorized_keys` and make a new one."
     },
     "aws": "Systems Manager"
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
     ],
     "why": "Replacing a broken machine beats repairing it.",
     "break": "Time the rebuild, then automate its slowest step.",
     "attack": {
      "surface": "none",
      "why": "Rebuilding adds no service; it is the standard way to evict an attacker."
     },
     "aws": "Auto Scaling replacement"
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
     ],
     "why": "On bare metal, something has to hand out load balancer IPs.",
     "break": "Overlap the range with DHCP and watch the conflict.",
     "attack": {
      "surface": "high",
      "why": "Every load-balanced IP is reachable by anyone on the LAN.",
      "try": "Scan the reserved range; expect only the ingress to answer.",
      "fix": "Expose apps only through the ingress."
     },
     "defend": {
      "signal": "kube-state-metrics shows which Services hold a MetalLB IP.",
      "alert": "Any MetalLB IP handed to something other than the ingress alerts.",
      "respond": "Delete the Service or put it behind the ingress, then find out who made it."
     },
     "aws": "Elastic Load Balancing"
    },
    {
     "id": "pl-secrets",
     "title": "Encrypted secrets",
     "do": "Encrypt secrets in git with SOPS and age, and decrypt them in the cluster.",
     "proof": "`git grep` finds only ciphertext, and the app still reads the secret.",
     "prep": [
      "iac:secrets"
     ],
     "why": "Plain-text secrets end up in git, logs and screenshots.",
     "break": "Remove the decryption key and watch the app fail.",
     "attack": {
      "surface": "high",
      "why": "Many breaches start with a secret left in git history.",
      "try": "Run `gitleaks git` over every lab repo's full history; expect no findings.",
      "fix": "Rotate anything it finds, and back up the age key offline, since it decrypts everything."
     },
     "defend": {
      "signal": "A `gitleaks` check on every push sees secrets before they reach history.",
      "alert": "A failed check stops the push and notifies you.",
      "respond": "Rotate the secret first, then rewrite history, since a copy may already exist."
     },
     "aws": "Secrets Manager"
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
     ],
     "why": "You can't run what you can't see, and metrics turn failure tests into numbers.",
     "break": "Fill a disk and see whether you hear about it.",
     "attack": {
      "surface": "low",
      "why": "Prometheus has no login and lists every target; Grafana charts often ship a known password.",
      "try": "From a VM, open Prometheus's targets page and try `admin` / `prom-operator` on Grafana; expect both refused.",
      "fix": "Change Grafana's password and keep both behind the ingress with a login."
     },
     "defend": {
      "signal": "Grafana logs failed logins, and Traefik logs each request with its source IP.",
      "alert": "Five failed Grafana logins in 5 minutes alerts.",
      "respond": "Change Grafana's admin password and check which logins succeeded recently."
     },
     "aws": "CloudWatch"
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
     ],
     "why": "One IP serves many apps by name, and TLS keeps the traffic private.",
     "break": "Let a certificate expire and see what clients do.",
     "attack": {
      "surface": "high",
      "why": "The ingress sees all web traffic, and its CA can sign certificates for any site.",
      "try": "Request an unrouted hostname and inspect your CA; expect a 404 and a `home.arpa` name constraint.",
      "fix": "Return 404 by default, and name-constrain the CA to `home.arpa`."
     },
     "defend": {
      "signal": "cert-manager logs every certificate it issues, with its names.",
      "alert": "A certificate for any name not on your list of apps alerts.",
      "respond": "Delete the certificate and find who created the Certificate resource."
     },
     "aws": "Application Load Balancer and ACM"
    },
    {
     "id": "pl-registry",
     "title": "Image registry",
     "do": "Run Zot, push your app image, and add your CA to `registries.yaml` on every node.",
     "proof": "A pod on each host runs an image pulled from `registry.home.arpa`.",
     "prep": [
      "docker:images",
      "k8s:k3s"
     ],
     "why": "Your own images need a home that doesn't depend on the internet.",
     "break": "Stop the registry and see which pods cannot start.",
     "attack": {
      "surface": "high",
      "why": "Whoever can push images controls what runs.",
      "try": "Push an image without logging in; expect it refused.",
      "fix": "Require authentication for pushes."
     },
     "defend": {
      "signal": "Zot logs every push and failed login.",
      "alert": "A push from anywhere but your build machine, or a failed push, alerts.",
      "respond": "Delete what was pushed and redeploy from images you built yourself."
     },
     "aws": "ECR"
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
     ],
     "why": "A Pi you can reach reliably is the base for its vote, its DNS and its node.",
     "break": "Pull its power and time how long it takes to come back.",
     "attack": {
      "surface": "high",
      "why": "Pi Imager can turn on password SSH, which makes the Pi an easy foothold.",
      "try": "Try a password login over SSH; expect `Permission denied (publickey)`.",
      "fix": "Turn off password login."
     },
     "defend": {
      "signal": "sshd on hester logs each password attempt.",
      "alert": "Any password attempt on hester alerts, since you only use keys.",
      "respond": "Check password login is still off, then find the source in your table."
     }
    },
    {
     "id": "he-wifi",
     "title": "Wi-Fi vs Ethernet",
     "do": "From hester, run `ping -c 200` and `iperf3` to a VM over Wi-Fi, then over a cable.",
     "proof": "A table of average latency, jitter (`mdev`), loss and throughput for both links.",
     "prep": [
      "edge:pi",
      "net:tools"
     ],
     "why": "Measuring a flaky link yourself shows why clusters want cables.",
     "break": "Repeat the Wi-Fi test while a video streams.",
     "attack": {
      "surface": "high",
      "why": "Radio can be captured or jammed from outside your home; a cable needs physical access.",
      "try": "Check your Wi-Fi security mode; expect WPA3, or WPA2 with protected management frames required.",
      "fix": "Use WPA3 with protected management frames, and keep quorum and DNS on a cable."
     },
     "defend": {
      "signal": "Prometheus's `up` for hester, and erdtree's syslog, show each Wi-Fi drop.",
      "alert": "Hester dropping off Wi-Fi more than three times in an hour alerts.",
      "respond": "Move hester to a cable, then look for jamming or a flood of deauthentication frames."
     }
    },
    {
     "id": "he-arm",
     "title": "ARM worker",
     "do": "Join hester as a k3s agent and taint it so only chosen pods land there.",
     "proof": "`kubectl get node hester -o wide` shows arm64 and Ready.",
     "prep": [
      "edge:arm",
      "k8s:scheduling"
     ],
     "why": "ARM nodes need multi-arch images, and meeting that on purpose teaches you to spot it.",
     "break": "Run an amd64-only image there and read the `exec format error`.",
     "attack": {
      "surface": "low",
      "why": "On an SD card and Wi-Fi, hester is the weakest node.",
      "try": "List the pods running on hester; expect only the ones you chose.",
      "fix": "Keep the taint so sensitive pods avoid it."
     },
     "defend": {
      "signal": "kube-state-metrics lists every pod scheduled on hester.",
      "alert": "Any pod on hester outside the namespaces you chose alerts.",
      "respond": "Find who gave that pod hester's toleration, and remove it."
     },
     "aws": "Graviton instances"
    },
    {
     "id": "he-flaky",
     "title": "A flaky node",
     "do": "Run hester as a worker for a day on Wi-Fi, then for a day on a cable.",
     "proof": "Grafana shows hester's NotReady periods for each day, side by side.",
     "prep": [
      "obs:metrics",
      "edge:pi"
     ],
     "why": "You see what Kubernetes does with an unreliable link instead of guessing.",
     "break": "Pull the cable mid-test and time how long until NotReady.",
     "attack": {
      "surface": "none",
      "why": "Observation only: it adds no service and no access."
     }
    },
    {
     "id": "he-ssd",
     "title": "Boot from SSD",
     "do": "Clone the SD card to an NVMe or USB SSD and set the bootloader to boot from it.",
     "proof": "`lsblk` shows `/` on the SSD, and hester boots with the SD card removed.",
     "prep": [
      "edge:pi",
      "stor:disks"
     ],
     "why": "SD cards wear out under etcd and log writes; a high-endurance card and fewer writes go far.",
     "break": "Run `fio` random writes on the SD card and on the SSD, and compare.",
     "attack": {
      "surface": "none",
      "why": "Moving the disk changes no service and no access."
     }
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
     ],
     "why": "JetPack ties the OS to NVIDIA's drivers, so this setup shapes everything after it.",
     "break": "Switch power modes with `nvpmodel` and compare the sample's speed.",
     "attack": {
      "surface": "high",
      "why": "A freshly flashed Jetson often keeps default accounts and open services.",
      "try": "Scan huang from a VM; expect only SSH and the services you chose.",
      "fix": "Close unused services and turn off password login."
     },
     "defend": {
      "signal": "huang's journal logs logins to every account, including JetPack's defaults.",
      "alert": "A login to any account but yours, or a new listening port, alerts.",
      "respond": "Disable the account and close the port; reflash huang if you can't explain it."
     }
    },
    {
     "id": "hu-node",
     "title": "GPU node",
     "do": "Join huang as a k3s agent, labelled and tainted for GPU workloads.",
     "proof": "Ordinary pods avoid huang, while a pod with the toleration runs there.",
     "prep": [
      "k8s:scheduling",
      "k8s:k3s"
     ],
     "why": "Labels and taints keep special hardware for special jobs.",
     "break": "Remove the taint and watch ordinary pods move in.",
     "attack": {
      "surface": "low",
      "why": "GPU drivers have deep access to the host.",
      "try": "In an app namespace, run a privileged pod with huang's toleration; expect it refused.",
      "fix": "Enforce Pod Security `baseline`, since anyone who can create pods can add the toleration."
     },
     "defend": {
      "signal": "The audit log records Pod Security denials, and kube-state-metrics shows pods on huang.",
      "alert": "A denied privileged pod, or any pod on huang that isn't a GPU workload, alerts.",
      "respond": "Find who tried it, and remove their right to create pods there."
     },
     "aws": "GPU node group"
    },
    {
     "id": "hu-gpu",
     "title": "GPU in a pod",
     "do": "Configure the NVIDIA container runtime in k3s and add an `nvidia` RuntimeClass.",
     "proof": "A pod with `runtimeClassName: nvidia` runs a CUDA sample on huang.",
     "prep": [
      "edge:jetson",
      "k8s:scheduling"
     ],
     "why": "Pods only see the GPU when the container runtime passes it through.",
     "break": "Run the same pod without the runtime class and read the error.",
     "attack": {
      "surface": "low",
      "why": "CPU and GPU share 8 GB, so one pod can starve the node.",
      "try": "Run a pod that fills GPU memory; expect its memory limit to stop it, not the node.",
      "fix": "Set memory limits on GPU pods."
     },
     "defend": {
      "signal": "Prometheus records memory kills and memory pressure on huang.",
      "alert": "Any memory kill on huang, or memory above 90% for 5 minutes, alerts.",
      "respond": "Find the pod that grew; an unknown pod using the GPU may be a miner."
     },
     "aws": "GPU instance types"
    },
    {
     "id": "hu-model",
     "title": "Model service",
     "do": "Serve a model of 3B or smaller with a JetPack build of Ollama at `llm.home.arpa`.",
     "proof": "`curl https://llm.home.arpa` from another node returns a generated answer.",
     "prep": [
      "edge:llm",
      "net:http"
     ],
     "why": "It gives the GPU a job and ties scheduling, ingress and storage together.",
     "break": "Load a model too big for 8 GB and note how it fails.",
     "attack": {
      "surface": "high",
      "why": "Ollama has no login, and its API can also pull and delete models.",
      "try": "From another pod, call Ollama's Service directly; expect the NetworkPolicy to block it.",
      "fix": "Require a login at the ingress and a NetworkPolicy so only the ingress reaches Ollama."
     },
     "defend": {
      "signal": "The ingress logs every call to `/api/pull` and `/api/delete`; blocked direct calls leave no trace.",
      "alert": "Any pull or delete that didn't come from you alerts.",
      "respond": "Compare `ollama list` with the models you expect, then cut off the caller."
     },
     "aws": "SageMaker endpoint"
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
     ],
     "why": "Two votes can't outvote each other; hester's third vote keeps the survivor running.",
     "break": "Power off hester and one host together and watch quorum fail.",
     "attack": {
      "surface": "high",
      "why": "Cluster members fully trust each other, so one compromised host owns both.",
      "try": "Check whether root on one host can SSH into the other and hester; expect yes, so guard all three.",
      "fix": "Protect both hosts equally and keep cluster traffic on the LAN."
     },
     "defend": {
      "signal": "Hosts log every root SSH session; cluster jobs run commands without a terminal.",
      "alert": "Any root SSH session with a terminal on a cluster member alerts.",
      "respond": "Assume every member is compromised, and check each one from its console."
     }
    },
    {
     "id": "rg-etcd",
     "title": "Three control planes",
     "do": "Join k3s servers on a haligtree VM and on hester, wired, to the highlander server.",
     "proof": "With either host powered off, `kubectl get nodes` still answers.",
     "prep": [
      "k8s:k3s",
      "k8s:cluster"
     ],
     "why": "etcd needs a majority, so surviving a host loss takes a third member off both hosts.",
     "break": "Stop two members and watch the API refuse writes.",
     "attack": {
      "surface": "high",
      "why": "Every k3s server holds all of etcd, so hester's SD card now carries every secret.",
      "try": "Run `k3s secrets-encrypt status` on each server; expect encryption enabled on all three.",
      "fix": "Turn on k3s secrets encryption and give hester the same hardening as the hosts."
     },
     "defend": {
      "signal": "The audit log records who read Secrets, and from where.",
      "alert": "Listing Secrets across all namespaces, by anyone but a controller, alerts.",
      "respond": "Revoke that user's access, then rotate every Secret they could read."
     },
     "aws": "EKS control plane across zones"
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
     ],
     "why": "hester and huang are arm64, so a mixed cluster needs every image for both architectures.",
     "break": "Push an amd64-only tag and schedule it on hester.",
     "attack": {
      "surface": "low",
      "why": "Two builds double the images to scan and patch.",
      "try": "Scan both architectures with `trivy`; expect every finding fixed or written down as accepted.",
      "fix": "Build both from one Dockerfile in one pipeline."
     },
     "defend": {
      "signal": "A nightly `trivy` scan of both architectures reports new findings.",
      "alert": "Any new critical finding in an image you run alerts.",
      "respond": "Rebuild both architectures on a patched base and roll out."
     },
     "aws": "Graviton multi-arch builds"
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
     ],
     "why": "Apple splits push, management and ownership so each fails and is secured alone; so will you.",
     "break": "Stop the Push container and check MDM still queues commands.",
     "attack": {
      "surface": "high",
      "why": "These three services decide what runs on every device, so they are the lab's crown jewels.",
      "try": "From a lab VM, scan hester's ports; expect only the three HTTPS ports and SSH open.",
      "fix": "Bind admin ports to localhost and firewall everything else."
     },
     "defend": {
      "signal": "Hester's firewall log and each service's access log, shipped to Loki.",
      "alert": "Any connection to hester on a port other than the three services and SSH alerts.",
      "respond": "Find the source VM and check whether it is an enrolled device or a stranger."
     }
    },
    {
     "id": "md-enrol",
     "title": "Automated enrolment",
     "do": "Register a VM's serial in the directory; on first boot its agent asks the directory, enrols and gets a certificate.",
     "proof": "Re-clone the VM and it appears in MDM's device list within a minute, with no manual step.",
     "prep": [
      "net:http",
      "go:basics"
     ],
     "why": "A wiped device should find its owner and enrol itself, like a new Mac on first boot.",
     "break": "Wipe a device mid-enrolment and check it ends up enrolled once, not twice.",
     "attack": {
      "surface": "high",
      "why": "A device that enrols with a serial it doesn't own takes your commands and sees your fleet.",
      "try": "From an unregistered VM, enrol with a made-up serial, then a copied one; expect both refused.",
      "fix": "Allow one live certificate per serial, and re-enrolment only after you release the device."
     },
     "defend": {
      "signal": "The directory logs every lookup with the serial and source IP.",
      "alert": "A lookup for an unknown serial, or a second enrolment for a live one, alerts.",
      "respond": "Revoke the new certificate and find the VM that asked."
     }
    },
    {
     "id": "md-command",
     "title": "Run one command",
     "do": "Queue `uptime` for one device; its agent checks in over HTTPS with its certificate, runs it and posts the result.",
     "proof": "MDM shows the command Acknowledged with its output; a failing command shows Error with its exit code.",
     "prep": [
      "go:basics",
      "go:errors"
     ],
     "why": "This is the core loop: MDM queues a command, the device fetches it, runs it and reports back.",
     "break": "Kill the agent mid-command and check MDM resends it and the agent runs it only once.",
     "attack": {
      "surface": "high",
      "why": "Check-ins carry commands and results, so a fake device or a replayed check-in can steal or spoof them.",
      "try": "From a lab VM, check in without a certificate, then replay a captured result; expect both refused.",
      "fix": "Require client certificates and reject results for commands that are already closed."
     },
     "defend": {
      "signal": "MDM logs every check-in with the certificate's serial and the command ID.",
      "alert": "A check-in without a valid certificate, or a second result for a closed command, alerts.",
      "respond": "Revoke the certificate it used and find where it was copied from."
     }
    },
    {
     "id": "md-push",
     "title": "Push nudge",
     "do": "Agents hold a connection to Push with their push token; MDM nudges the token and the device checks in.",
     "proof": "With polling turned off, a queued command finishes within 5 seconds.",
     "prep": [
      "go:concurrency",
      "net:tcp"
     ],
     "why": "Polling is slow or wasteful; a push service that only says \"check in\" makes commands near instant.",
     "break": "Restart the Push container and time how long until every device reconnects.",
     "attack": {
      "surface": "high",
      "why": "A stolen push token lets anyone wake a device, so the nudge must carry nothing worth stealing.",
      "try": "Capture a nudge, then send one to a token from a lab VM; expect an empty payload and a refusal.",
      "fix": "Accept nudges only from MDM's certificate, and keep every nudge empty."
     },
     "defend": {
      "signal": "Push logs each nudge with its sender, and MDM logs the check-in that follows.",
      "alert": "A nudge from anyone but MDM, or a device nudged but silent for 10 minutes, alerts.",
      "respond": "Check whether the device is down or its token was stolen, and rotate the token."
     }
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
     ],
     "why": "One command to many devices is where mistakes scale, so rollouts need groups and a limit.",
     "break": "Send a command to every device with one host powered off, and check its devices catch up later.",
     "attack": {
      "surface": "high",
      "why": "A command aimed at the wrong group runs everywhere at once.",
      "try": "Send a command to a group that doesn't exist, then an empty one; expect both refused, not sent to all.",
      "fix": "Treat an unknown or empty target as an error, never as every device."
     },
     "defend": {
      "signal": "MDM logs each command with its target group and device count.",
      "alert": "A command that targets more than half the fleet alerts, so wide rollouts are always deliberate.",
      "respond": "Pause the rollout in MDM and check who queued it."
     }
    },
    {
     "id": "md-signed",
     "title": "Signed commands",
     "do": "MDM signs each command with a key kept in SOPS; agents check the signature before running anything.",
     "proof": "A command with one byte changed is refused, and MDM shows Error with the reason.",
     "prep": [
      "iac:secrets",
      "go:errors"
     ],
     "why": "A device should run only what MDM signed, even if someone gets between them.",
     "break": "Rotate the signing key and check devices accept the new key and refuse the old one.",
     "attack": {
      "surface": "high",
      "why": "Anyone who can change or replay a command in transit runs code on your whole fleet.",
      "try": "Edit a queued command in MDM's database, and replay an old signed one; expect both refused.",
      "fix": "Sign the command ID and an expiry with the payload, and keep a list of IDs already run."
     },
     "defend": {
      "signal": "Agents report a bad signature as Error with a reason.",
      "alert": "Any signature failure alerts at once, since MDM never sends a bad one.",
      "respond": "Freeze the queue, find who changed MDM's database, and rotate the key."
     }
    },
    {
     "id": "md-history",
     "title": "History and audit",
     "do": "Ship MDM's command log to Loki: who queued it, which devices, each status and a hash of the output.",
     "proof": "In Grafana, find every command sent to huang's containers last week and its result.",
     "prep": [
      "obs:logs"
     ],
     "why": "Fleet tools are an attacker's favourite path, so you need who ran what, where and with what result.",
     "break": "Delete a command from MDM's database and check Loki still has it.",
     "attack": {
      "surface": "high",
      "why": "Someone with MDM access will try to erase what they ran.",
      "try": "As MDM's admin, delete a command's history; expect Loki's copy unchanged.",
      "fix": "Ship each event as it happens, and give hester no right to delete in Loki."
     },
     "defend": {
      "signal": "MDM's admin actions and command events in Loki.",
      "alert": "A gap in MDM's event IDs, or MDM silent for an hour while devices check in, alerts.",
      "respond": "Compare Loki with MDM's database to find what was removed."
     }
    },
    {
     "id": "md-compare",
     "title": "Compare with NanoMDM",
     "do": "Run NanoMDM in a container on hester and list what it does that yours doesn't, and the reverse.",
     "proof": "A runbook note lists three ideas to adopt from NanoMDM and one choice you'd keep.",
     "prep": [
      "go:types",
      "go:basics"
     ],
     "why": "Running the real thing shows what your version skipped and why Apple built it that way.",
     "break": "Send NanoMDM a check-in from your agent and note exactly where the protocols differ.",
     "attack": {
      "surface": "low",
      "why": "A second MDM on hester is a second door that is easy to forget.",
      "try": "From a lab VM, call NanoMDM's API with no key and the default key; expect both refused.",
      "fix": "Set its API key, keep it off the lab network, and stop it when you're done."
     },
     "defend": {
      "signal": "Hester's firewall log and NanoMDM's access log in Loki.",
      "alert": "Any request to NanoMDM from outside hester alerts.",
      "respond": "Stop NanoMDM's container and check what the caller reached."
     }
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
      "shell:cron"
     ],
     "why": "A schedule that overlaps itself or never runs fails quietly.",
     "break": "Delete the CronJob and watch no new Job appear.",
     "attack": {
      "surface": "low",
      "why": "A job image with broad rights is a ready foothold.",
      "try": "Run `kubectl auth can-i --list` as the job service account; expect a short list.",
      "fix": "Give the job its own service account with minimal rights."
     },
     "defend": {
      "signal": "kube-state-metrics reports each Job and its start time.",
      "alert": "Alert when no Job has started within twice the schedule interval.",
      "respond": "Check `kubectl get cronjob` for suspend, then the last Job events."
     }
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
     ],
     "why": "Kubernetes only knows success or failure from the exit code.",
     "break": "Make the job return 1 and watch the Job retry then fail.",
     "attack": {
      "surface": "low",
      "why": "A job that logs its secrets leaks them to anyone who reads logs.",
      "try": "Grep the job logs for the token value; expect no match.",
      "fix": "Log counts and ids, never credentials."
     },
     "defend": {
      "signal": "The pod exits non-zero and the Job records a failed pod.",
      "alert": "Alert on any Job with a failed pod.",
      "respond": "Read `kubectl logs job/NAME` and fix the cause before the next run."
     }
    },
    {
     "id": "cj-idem",
     "title": "Safe to run twice",
     "do": "Give the job a --date flag and make it idempotent, so a retry or a backfill never double-counts.",
     "proof": "Running the same date twice leaves the data identical, and a backfill for last week works.",
     "prep": [
      "go:cron",
      "go:tooling"
     ],
     "why": "Retries and backfills happen, so a second run must change nothing.",
     "break": "Run the job twice for one date and compare the output.",
     "attack": {
      "surface": "low",
      "why": "Replaying a run on purpose can double-charge or double-send.",
      "try": "Run the job twice for one date; expect identical data, not duplicates.",
      "fix": "Key every write on the run date or an id."
     },
     "defend": {
      "signal": "The output row count for a date changes after a second run.",
      "alert": "Alert when a date has more output rows than its first run.",
      "respond": "Pause the CronJob, dedupe the date, then fix the write."
     }
    },
    {
     "id": "cj-signals",
     "title": "Stops on SIGTERM",
     "do": "Pass a context from signal.NotifyContext through the work, so a terminating pod stops cleanly.",
     "proof": "`kubectl delete pod` mid-run logs a clean stop within the grace period, with no half-written output.",
     "prep": [
      "go:cron",
      "go:concurrency"
     ],
     "why": "Pods are killed on deploys and drains; half-done work must stay safe.",
     "break": "Delete the pod mid-run and see whether the output is half written.",
     "attack": {
      "surface": "low",
      "why": "A job that ignores SIGTERM is killed hard and can leave locks or partial data.",
      "try": "Delete the pod mid-run; expect a clean exit and no partial output.",
      "fix": "Pass the signal context into every step."
     },
     "defend": {
      "signal": "The pod ends with exit code 137 instead of 0 or 1.",
      "alert": "Alert on Job pods that end with exit code 137.",
      "respond": "Check terminationGracePeriodSeconds and that the work honours the context."
     }
    },
    {
     "id": "cj-retry",
     "title": "Retry without hammering",
     "do": "Retry a flaky dependency with exponential backoff and a cap, and let backoffLimit handle the rest.",
     "proof": "With the dependency down, the log shows doubling gaps, then the pod exits 1 and the Job retries.",
     "prep": [
      "go:cron"
     ],
     "why": "A tight retry loop can knock a struggling dependency flat.",
     "break": "Point the job at a dead host and count the attempts per minute.",
     "attack": {
      "surface": "low",
      "why": "A retry storm is a self-inflicted denial of service.",
      "try": "Point the job at a stub that always fails; expect spaced, capped attempts.",
      "fix": "Add backoff, a cap and jitter."
     },
     "defend": {
      "signal": "The dependency sees a spike of requests at the job start time.",
      "alert": "Alert when requests per second to a dependency spike during a run.",
      "respond": "Lower backoffLimit, suspend the CronJob and fix the backoff."
     }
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
     ],
     "why": "A job that fails silently is worse than one that fails loudly.",
     "break": "Make a Job fail and check that your phone is told.",
     "attack": {
      "surface": "none",
      "why": "This is a defence skill, so there is no attack surface of its own.",
      "try": "Review the alert rules; every CronJob needs a failed and a missing-run rule.",
      "fix": "Add the missing rule."
     },
     "defend": {
      "signal": "kube-state-metrics shows failed Jobs and the last success time.",
      "alert": "Alert on failed Jobs and on no success within the expected window.",
      "respond": "Open the Job logs, then rerun it by hand with `kubectl create job --from`."
     }
    },
    {
     "id": "cj-java",
     "title": "Scheduled work inside a service",
     "do": "Know when a Spring @Scheduled method is fine and when it should be a CronJob.",
     "proof": "You can say why a @Scheduled job runs three times in a 3-replica Deployment, and two ways to fix it.",
     "prep": [
      "java:spring"
     ],
     "why": "Choosing wrong means duplicate runs in every replica.",
     "break": "Scale the service to 3 and count how many runs fire.",
     "attack": {
      "surface": "low",
      "why": "Duplicate runs repeat a side effect, such as sending a message several times.",
      "try": "Scale to 3 replicas; expect one run per tick with a lock.",
      "fix": "Move the work to a CronJob or add a lock."
     },
     "defend": {
      "signal": "Three log lines for the same tick come from three pods.",
      "alert": "Alert when a task logs more than one start per tick.",
      "respond": "Scale to 1 now and move the task to a CronJob."
     }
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
     ],
     "why": "A pipeline is the base for everything else in Flink.",
     "break": "Stop the broker and watch the source stall.",
     "attack": {
      "surface": "high",
      "why": "Malformed records can crash a job that trusts its input.",
      "try": "Produce a bad record; expect it filtered or parked, not a crash loop.",
      "fix": "Validate input and send the bad ones to a side output."
     },
     "defend": {
      "signal": "The job restarts repeatedly with the same exception.",
      "alert": "Alert when a job restarts more than 3 times in 10 minutes.",
      "respond": "Read the job exception, take a savepoint if it is up, then fix the parser."
     }
    },
    {
     "id": "fl-eventtime",
     "title": "Event time and watermarks",
     "do": "Use event time with bounded out-of-orderness and a tumbling window.",
     "proof": "Events sent out of order inside the bound land in the right window, and later ones go to the late path.",
     "prep": [
      "java:flink"
     ],
     "why": "Wrong time handling gives wrong counts that look right.",
     "break": "Send an event 10 minutes late and see which window it lands in.",
     "attack": {
      "surface": "low",
      "why": "Forged timestamps can pull events into the wrong window or stall watermarks.",
      "try": "Send an event dated far in the future; expect it ignored or flagged.",
      "fix": "Reject timestamps outside a sane range."
     },
     "defend": {
      "signal": "The watermark jumps ahead of wall-clock time.",
      "alert": "Alert when the watermark is ahead of the current time.",
      "respond": "Drop the bad source or filter its events, then restart from a savepoint."
     }
    },
    {
     "id": "fl-state",
     "title": "Keyed state",
     "do": "Count events per key with ValueState in a KeyedProcessFunction.",
     "proof": "Counts are right per key, and survive a restart from a savepoint.",
     "prep": [
      "java:flink"
     ],
     "why": "State is what makes streaming useful, and what makes recovery hard.",
     "break": "Restart without a checkpoint and watch the counts reset.",
     "attack": {
      "surface": "low",
      "why": "Unbounded keys let an attacker grow state until the job runs out of memory.",
      "try": "Send events with a million fresh keys; expect state size to stay bounded.",
      "fix": "Add state TTL and cap the key space."
     },
     "defend": {
      "signal": "State size grows without limit.",
      "alert": "Alert when state size grows steadily for an hour.",
      "respond": "Enable state TTL and restore from a savepoint."
     }
    },
    {
     "id": "fl-snap",
     "title": "Checkpoints and savepoints",
     "do": "Turn on checkpointing, set uids on operators, take a savepoint, and restore from it.",
     "proof": "Stop with a savepoint, start with `-s`, and the job resumes from the same offsets and state.",
     "prep": [
      "java:flinkops",
      "java:flink"
     ],
     "why": "Without a snapshot, every restart loses the job’s memory.",
     "break": "Kill the TaskManager and watch the job resume from the last checkpoint.",
     "attack": {
      "surface": "low",
      "why": "A savepoint holds your data in plain files, so storage rights matter.",
      "try": "List the savepoint bucket from a lab VM with no keys; expect it refused.",
      "fix": "Restrict the bucket to the job’s identity."
     },
     "defend": {
      "signal": "Checkpoints begin to fail or take much longer.",
      "alert": "Alert on a failed checkpoint or a duration above the interval.",
      "respond": "Check storage reachability and backpressure before raising the timeout."
     }
    },
    {
     "id": "fl-eos",
     "title": "Exactly-once to Kafka",
     "do": "Use a transactional Kafka sink and read_committed consumers downstream.",
     "proof": "Killing a TaskManager mid-run produces no duplicate records in the output topic.",
     "prep": [
      "java:flink",
      "java:kafka"
     ],
     "why": "Exactly-once only holds if both ends cooperate.",
     "break": "Read the output topic with read_uncommitted and see aborted records.",
     "attack": {
      "surface": "low",
      "why": "A consumer that reads uncommitted data sees records that never happened.",
      "try": "Read with read_uncommitted; expect aborted records you must not act on.",
      "fix": "Set read_committed on every downstream consumer."
     },
     "defend": {
      "signal": "The transactional producer times out or is fenced.",
      "alert": "Alert on transaction timeouts and producer fenced errors.",
      "respond": "Raise the transaction timeout above checkpoint time and restart from a checkpoint."
     }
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
     ],
     "why": "The operator turns a YAML file into a running, upgradable job.",
     "break": "Change the image and see the job upgrade with a savepoint.",
     "attack": {
      "surface": "low",
      "why": "Anyone who can edit a FlinkDeployment can run any code in the cluster.",
      "try": "Try `kubectl auth can-i create flinkdeployments` as a normal user; expect no.",
      "fix": "Limit RBAC on the Flink resources to the deploy identity."
     },
     "defend": {
      "signal": "The operator logs every spec change and upgrade.",
      "alert": "Alert when a FlinkDeployment spec changes outside of your pipeline.",
      "respond": "Revert the spec in git and let the operator restore the job."
     }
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
     ],
     "why": "You cannot fix lag or backpressure you cannot see.",
     "break": "Slow the sink on purpose and watch backpressure rise.",
     "attack": {
      "surface": "none",
      "why": "This is a defence skill, so there is no attack surface of its own.",
      "try": "Open the dashboards and confirm each alert has a test.",
      "fix": "Add the missing panel."
     },
     "defend": {
      "signal": "Flink exports checkpoint, backpressure and lag metrics.",
      "alert": "Alert on consumer lag growing for 10 minutes.",
      "respond": "Find the slow operator in the UI, scale it, then check lag drains."
     }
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
     ],
     "why": "Clear errors and validation keep bad input out of your code.",
     "break": "Post an invalid body and check you get a 400, not a 500.",
     "attack": {
      "surface": "high",
      "why": "Unvalidated input is the usual way into a service.",
      "try": "POST an oversize or malformed body; expect a 400 and no stack trace.",
      "fix": "Validate with @Valid and hide internals in error bodies."
     },
     "defend": {
      "signal": "The access log shows a burst of 4xx and 5xx from one client.",
      "alert": "Alert when 5xx exceeds 1% of requests for 5 minutes.",
      "respond": "Block the client at the edge and check the validation rule."
     }
    },
    {
     "id": "sv-kafka",
     "title": "Consume and produce",
     "do": "Read a topic with @KafkaListener, write another with KafkaTemplate, and make the handler idempotent.",
     "proof": "Replaying the topic from the start leaves the results unchanged.",
     "prep": [
      "java:kafka",
      "java:spring"
     ],
     "why": "A handler that is not safe to repeat will corrupt data when Kafka redelivers.",
     "break": "Restart the consumer mid-batch and see duplicates.",
     "attack": {
      "surface": "high",
      "why": "A forged message on the topic is trusted if you never check it.",
      "try": "Produce a message with a bogus id from a lab VM; expect it rejected.",
      "fix": "Use broker ACLs and validate every record."
     },
     "defend": {
      "signal": "The consumer logs a deserialization or validation failure.",
      "alert": "Alert on a sustained rise in failed or skipped records.",
      "respond": "Park the record, check who can write to the topic and tighten ACLs."
     }
    },
    {
     "id": "sv-dlt",
     "title": "Park the poison message",
     "do": "Send a record that keeps failing to a dead-letter topic after a few retries.",
     "proof": "A malformed record lands in the dead-letter topic and the consumer keeps going.",
     "prep": [
      "java:kafka"
     ],
     "why": "One poison record must not block a whole partition.",
     "break": "Send a bad record and confirm it lands in the dead-letter topic.",
     "attack": {
      "surface": "low",
      "why": "A flood of bad records can fill the dead-letter topic and hide real ones.",
      "try": "Send 1000 bad records; expect a bounded dead-letter topic and an alert.",
      "fix": "Set retention and an alert on dead-letter volume."
     },
     "defend": {
      "signal": "The dead-letter topic’s message count rises.",
      "alert": "Alert when dead-letter messages appear at all.",
      "respond": "Read the dead-letter records, fix the cause, then replay them."
     }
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
     ],
     "why": "Wrong probes make Kubernetes kill healthy pods or route to broken ones.",
     "break": "Fail readiness and see the pod removed from the Service.",
     "attack": {
      "surface": "low",
      "why": "Open actuator endpoints can leak config and environment values.",
      "try": "Curl /actuator/env from outside the pod; expect refused.",
      "fix": "Expose only health and prometheus, and keep the rest internal."
     },
     "defend": {
      "signal": "Requests to /actuator paths come from outside the cluster.",
      "alert": "Alert on external requests to actuator endpoints beyond health.",
      "respond": "Remove the exposure and rotate anything the endpoint showed."
     }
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
     ],
     "why": "Deploys kill pods, so in-flight work must finish first.",
     "break": "Roll the Deployment under load and count failed requests.",
     "attack": {
      "surface": "low",
      "why": "A service that dies mid-write can leave half a record behind.",
      "try": "Roll out under load; expect zero failed requests.",
      "fix": "Enable graceful shutdown and set a grace period longer than the timeout."
     },
     "defend": {
      "signal": "Pods exit with 137 during rollouts.",
      "alert": "Alert on a spike of 5xx during a rollout.",
      "respond": "Pause the rollout and check the shutdown timeout."
     }
    },
    {
     "id": "sv-test",
     "title": "Test it",
     "do": "Test the web layer with MockMvc and the downstream calls with WireMock.",
     "proof": "The tests pass offline, and fail when a stub returns an error.",
     "prep": [
      "java:test"
     ],
     "why": "Tests are what let you change a service without fear.",
     "break": "Break a mapping and see which test fails first.",
     "attack": {
      "surface": "none",
      "why": "This is a quality skill, so there is no attack surface of its own.",
      "try": "Review that a test covers each error status.",
      "fix": "Add the missing test."
     },
     "defend": {
      "signal": "The CI run fails on the pipeline.",
      "alert": "Alert on a failed main-branch build.",
      "respond": "Fix or revert the commit before merging more."
     }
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
     ],
     "why": "A badly sized JVM gets killed by the container limit.",
     "break": "Set a low memory limit and watch the pod OOMKilled.",
     "attack": {
      "surface": "high",
      "why": "A fat image with a shell and root user helps an attacker once they are in.",
      "try": "Run `kubectl exec` and try `id`; expect a non-root user.",
      "fix": "Use a slim base image and USER nonroot."
     },
     "defend": {
      "signal": "Pods report OOMKilled or restart often.",
      "alert": "Alert on OOMKilled pods and repeated restarts.",
      "respond": "Raise the memory limit or cut the heap, then check for a leak."
     }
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
     ],
     "why": "A BFF is the front door, so its basics must be solid.",
     "break": "Send malformed JSON and see what the handler returns.",
     "attack": {
      "surface": "high",
      "why": "The BFF is exposed to clients, so every input is untrusted.",
      "try": "Send a huge or malformed body; expect a 400 and a bounded read.",
      "fix": "Limit body size and validate every field."
     },
     "defend": {
      "signal": "The access log shows many 400s from one address.",
      "alert": "Alert when 4xx from one client exceeds a threshold.",
      "respond": "Rate limit or block that client and check the body limit."
     }
    },
    {
     "id": "bf-fanout",
     "title": "Fan out with deadlines",
     "do": "Call two or three backends in parallel with errgroup and a shared deadline, then merge the results.",
     "proof": "Total latency is close to the slowest backend, not the sum, and cancelling the request cancels the calls.",
     "prep": [
      "go:bff",
      "go:concurrency"
     ],
     "why": "Fanning out cuts latency but multiplies load on the backends.",
     "break": "Slow one backend and watch the total latency.",
     "attack": {
      "surface": "low",
      "why": "One request becomes several, so a small flood becomes a large one.",
      "try": "Send 100 requests a second; expect backends to see a bounded load.",
      "fix": "Add a concurrency limit and a rate limit."
     },
     "defend": {
      "signal": "Backend request rate is a multiple of the BFF rate.",
      "alert": "Alert when the backend-to-BFF request ratio rises.",
      "respond": "Throttle at the BFF and check the errgroup limit."
     }
    },
    {
     "id": "bf-partial",
     "title": "Survive a slow backend",
     "do": "Set client timeouts, and return a degraded response when an optional backend fails.",
     "proof": "A backend delayed past the timeout gives a fast response with that part marked unavailable.",
     "prep": [
      "go:bff",
      "net:http"
     ],
     "why": "A slow optional backend should not break the whole page.",
     "break": "Delay an optional backend and see the response degrade.",
     "attack": {
      "surface": "low",
      "why": "A slow dependency can pin your goroutines and exhaust the service.",
      "try": "Hold a backend open; expect the BFF to time out and answer.",
      "fix": "Set client and request deadlines everywhere."
     },
     "defend": {
      "signal": "Goroutine count and latency climb together.",
      "alert": "Alert when goroutines or p99 latency stay high.",
      "respond": "Lower the timeout and return the degraded response."
     }
    },
    {
     "id": "bf-stub",
     "title": "Stub the backends",
     "do": "Run WireMock as the downstream services, with stubs in mappings files and a reset between tests.",
     "proof": "The BFF runs against WireMock with no real service, and unmatched requests show up in the admin API.",
     "prep": [
      "python:wiremock"
     ],
     "why": "Stubs let you test the BFF without real backends.",
     "break": "Reset WireMock and see the stubs vanish.",
     "attack": {
      "surface": "low",
      "why": "An open WireMock admin API lets anyone rewrite your test world.",
      "try": "Curl the admin API from another VM; expect it refused.",
      "fix": "Keep WireMock on localhost or a private network."
     },
     "defend": {
      "signal": "Unexpected stub changes show in the WireMock request journal.",
      "alert": "Alert on admin requests from any unexpected source.",
      "respond": "Restart WireMock from mappings and close the port."
     }
    },
    {
     "id": "bf-behave",
     "title": "Contract tests with behave",
     "do": "Write behave features that call the BFF while WireMock plays the backends.",
     "proof": "`behave --tags=@bff` passes, and fails when you remove a stub or change a field.",
     "prep": [
      "python:behave",
      "python:wiremock"
     ],
     "why": "Contract tests prove the BFF does what clients expect.",
     "break": "Change a response field and see the scenario fail.",
     "attack": {
      "surface": "none",
      "why": "This is a test skill, so there is no attack surface of its own.",
      "try": "Check each scenario asserts status and body.",
      "fix": "Add the missing assertion."
     },
     "defend": {
      "signal": "The behave run fails in CI.",
      "alert": "Alert on a failed contract test on main.",
      "respond": "Compare the stub with the real backend, then fix the BFF or the stub."
     }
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
     ],
     "why": "You only trust timeouts and retries once you have seen them fire.",
     "break": "Add a 5 second delay and check the BFF times out in 800 ms.",
     "attack": {
      "surface": "low",
      "why": "Faults you never tested are the ones that take you down in production.",
      "try": "Inject a connection reset; expect a degraded response, not a hang.",
      "fix": "Add the missing timeout or fallback."
     },
     "defend": {
      "signal": "Error rate and latency rise when a backend misbehaves.",
      "alert": "Alert on BFF error rate above 2% for 5 minutes.",
      "respond": "Check which dependency faulted and whether the fallback ran."
     }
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
     ],
     "why": "Without metrics and request ids you are guessing.",
     "break": "Send a failing request and trace it by request id.",
     "attack": {
      "surface": "low",
      "why": "Logs can leak tokens and personal data.",
      "try": "Grep the logs for an Authorization header; expect none.",
      "fix": "Strip secrets and personal data from logs."
     },
     "defend": {
      "signal": "A token or email appears in a log line.",
      "alert": "Alert on log lines matching a secret pattern.",
      "respond": "Rotate the leaked value and fix the logger."
     }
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
     ],
     "why": "A small, locked-down image is easier to run and harder to abuse.",
     "break": "Set a low CPU limit and watch the throttling.",
     "attack": {
      "surface": "high",
      "why": "A running BFF with root and no limits gives an attacker everything.",
      "try": "Exec into the pod and try `id`; expect non-root and no shell.",
      "fix": "Use a distroless image, runAsNonRoot and limits."
     },
     "defend": {
      "signal": "The pod runs as root or without limits.",
      "alert": "Alert on pods without limits or running as root.",
      "respond": "Redeploy with the hardened spec."
     }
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
     ],
     "why": "Anyone who reaches port 22 can guess passwords, but not keys.",
     "break": "Turn off passwords before testing your key, then recover from the console.",
     "attack": {
      "surface": "high",
      "why": "SSH is the most common way into Linux, usually through weak passwords.",
      "try": "On a throwaway VM with passwords on, try wrong guesses; expect fail2ban to ban you.",
      "fix": "Use keys only, plus fail2ban."
     },
     "defend": {
      "signal": "sshd's `Invalid user` and `[preauth]` lines, and fail2ban's bans, reach Loki.",
      "alert": "Ten failures from one IP in 5 minutes, or any ban, alerts within a minute.",
      "respond": "Look up the IP in your table; if it's a lab VM, snapshot it, then shut it down."
     },
     "aws": "EC2 key pairs"
    },
    {
     "id": "sec-fw",
     "title": "Per-VM firewall",
     "do": "Turn on the Proxmox firewall and allow only the ports each VM needs.",
     "proof": "`nmap` from one VM shows only the allowed ports on another.",
     "prep": [
      "sec:firewall",
      "net:ports"
     ],
     "why": "On a default-open network, one compromised VM can reach all the others.",
     "break": "Block SSH by mistake and fix it from the console.",
     "attack": {
      "surface": "high",
      "why": "Without rules, every VM can reach every other on any port.",
      "try": "Scan the lab from one VM; expect only each VM's allowed ports.",
      "fix": "Deny by default."
     },
     "defend": {
      "signal": "The Proxmox firewall logs connections it drops between VMs.",
      "alert": "One VM hitting 20 blocked ports in a minute alerts, since that's a scan.",
      "respond": "Isolate the scanning VM and check what is running on it."
     },
     "aws": "Security groups"
    },
    {
     "id": "sec-least",
     "title": "Least privilege",
     "do": "Give each tool its own user or token with only the rights it needs.",
     "proof": "A list of credentials, each with its rights and owner, and no shared root.",
     "prep": [
      "sec:ssh",
      "linux:perms"
     ],
     "why": "Limited credentials turn a leak into a small problem.",
     "break": "Remove one right and see which action fails.",
     "attack": {
      "surface": "high",
      "why": "Over-powered credentials turn a small leak into a full compromise.",
      "try": "Review every token's rights; expect none with admin rights its job doesn't need.",
      "fix": "Trim it to its job."
     },
     "defend": {
      "signal": "Each credential's actions are logged under its own name, including refusals.",
      "alert": "Any permission refusal for a service credential alerts, since a working tool never hits one.",
      "respond": "Rotate the credential and find out what it was used for."
     },
     "aws": "IAM roles and policies"
    },
    {
     "id": "sec-pods",
     "title": "Pod guardrails",
     "do": "Label app namespaces to enforce Pod Security `restricted`, and turn off unneeded service account tokens.",
     "proof": "`kubectl apply` of a privileged pod in an app namespace is refused.",
     "prep": [
      "sec:pods"
     ],
     "why": "A pod that can mount the host's disk is root on that node.",
     "break": "Relax one namespace to `privileged` and see what a pod can then read.",
     "attack": {
      "surface": "high",
      "why": "Without guardrails, any pod can mount the host's disk and become root on the node.",
      "try": "In a test namespace, run a pod that mounts the host's `/`; expect it refused.",
      "fix": "Enforce `restricted` everywhere except namespaces that truly need more."
     },
     "defend": {
      "signal": "The audit log records Pod Security denials with the user and namespace.",
      "alert": "Any denied pod asking for `hostPath` or privileged mode alerts.",
      "respond": "Find who asked for it and remove their right to create pods."
     }
    },
    {
     "id": "sec-podnet",
     "title": "Encrypted pod traffic",
     "do": "Switch flannel's backend to `wireguard-native` on every k3s server and agent.",
     "proof": "`tcpdump` between the hosts shows UDP 51820 and no VXLAN on port 8472.",
     "prep": [
      "sec:pods",
      "net:tcp"
     ],
     "why": "Pod traffic between hosts crosses your LAN in the clear by default.",
     "break": "Block 51820 on one node and see which pods lose their neighbours.",
     "attack": {
      "surface": "high",
      "why": "VXLAN is plaintext and unauthenticated, so anyone on the LAN can read or inject pod traffic.",
      "try": "Capture UDP 8472 between hosts; expect no traffic, only WireGuard on 51820.",
      "fix": "Use `wireguard-native`, or allow 8472 only between node IPs."
     },
     "defend": {
      "signal": "The firewall log shows VXLAN on UDP 8472 if a node falls back from WireGuard.",
      "alert": "Any UDP 8472 traffic between hosts alerts.",
      "respond": "Check flannel's backend on that node and bring it back to `wireguard-native`."
     }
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
     ],
     "why": "DNS shows every site your devices contact, and filtering blocks trackers.",
     "break": "Shut hester down, watch the house lose DNS, then add a fallback.",
     "attack": {
      "surface": "high",
      "why": "Devices can skip the filter with their own resolver, and the log records everyone's browsing.",
      "try": "Query a public resolver from a laptop; expect it blocked, and no `home.arpa` lookups sent upstream.",
      "fix": "Block outbound DNS except from the resolvers, and never forward `home.arpa` upstream."
     },
     "defend": {
      "signal": "The firewall logs DNS sent to resolvers outside the lab, by device.",
      "alert": "Any device sending DNS to an outside resolver alerts.",
      "respond": "Find the device; malware often brings its own resolver."
     },
     "aws": "Route 53 Resolver DNS Firewall"
    },
    {
     "id": "pr-vpn",
     "title": "WireGuard VPN",
     "do": "Run WireGuard so you can reach the lab remotely without exposing its services.",
     "proof": "On mobile data, `ssh highlander.home.arpa` works through the tunnel.",
     "prep": [
      "sec:vpn"
     ],
     "why": "One well-defended door beats many weak ones.",
     "break": "Remove your peer and confirm access stops.",
     "attack": {
      "surface": "high",
      "why": "The VPN port faces the internet, so its keys are everything.",
      "try": "Scan your public IP from outside; expect nothing open, since WireGuard ignores strangers.",
      "fix": "Expose only the WireGuard UDP port."
     },
     "defend": {
      "signal": "WireGuard records each peer's latest handshake and the IP it came from.",
      "alert": "A handshake from a new endpoint IP, or a peer you thought was offline, alerts.",
      "respond": "Remove that peer's public key from the server and make a new key pair."
     },
     "aws": "Client VPN"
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
     ],
     "why": "Anything forwarded to the internet gets scanned within hours.",
     "break": "Turn UPnP back on and list what your devices open.",
     "attack": {
      "surface": "high",
      "why": "Forgotten forwards and UPnP are how home labs get found.",
      "try": "List forwards, UPnP mappings and remote admin, then scan a lab host's IPv6; expect only WireGuard.",
      "fix": "Remove what you can't justify, turn off remote admin, and block inbound IPv6 by default."
     },
     "defend": {
      "signal": "erdtree logs new port forwards and UPnP mappings.",
      "alert": "Any new port forward or UPnP mapping alerts.",
      "respond": "Remove it, then find the device that asked for it."
     }
    },
    {
     "id": "pr-dns-backup",
     "title": "DNS fallback",
     "do": "Run a second Pi-hole or AdGuard Home on a VM, sync its settings, and hand out both.",
     "proof": "With hester powered off, `dig app.home.arpa` and a public name both answer.",
     "prep": [
      "net:dns"
     ],
     "why": "If hester is the only DNS server, losing it takes the whole house offline.",
     "break": "Change a record on hester only and find which clients still see the old one.",
     "attack": {
      "surface": "low",
      "why": "Two DNS servers mean two admin pages where someone could change your records.",
      "try": "From a lab VM, try default passwords on both admin pages; expect both refused.",
      "fix": "Use strong passwords and allow admin access only from the lab."
     },
     "defend": {
      "signal": "Both resolvers log admin logins and record changes, and Loki keeps them.",
      "alert": "A failed admin login, or a record change you didn't make, alerts.",
      "respond": "Change both admin passwords and compare their records with your notes."
     }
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
     ],
     "why": "Notes turn a forgotten fix into a lookup.",
     "break": "Make a change without noting it, then try to undo it a week later.",
     "attack": {
      "surface": "low",
      "why": "Notes collect IPs and, by accident, passwords.",
      "try": "Run `gitleaks` on the notes; expect no findings.",
      "fix": "Keep secrets and the real IP table out of the repo."
     },
     "defend": {
      "signal": "A `gitleaks` check on every push to the notes repo sees secrets before they land.",
      "alert": "A failed check stops the push and notifies you.",
      "respond": "Rotate the secret, then remove it from history."
     }
    },
    {
     "id": "up-config",
     "title": "Config backups",
     "do": "Back up `/etc/pve` and `k3s etcd-snapshot` output to the NAS on a schedule.",
     "proof": "You restore the cluster state on a spare VM.",
     "prep": [
      "stor:backup",
      "pve:backup"
     ],
     "why": "Host configs and cluster state are the slowest things to rebuild from memory.",
     "break": "Delete a namespace and restore it.",
     "attack": {
      "surface": "low",
      "why": "`/etc/pve/priv` and etcd snapshots hold API token secrets and every Kubernetes secret.",
      "try": "Check who can read the backup files; expect only root, with the files encrypted.",
      "fix": "Encrypt them and restrict access."
     },
     "defend": {
      "signal": "The NAS logs every read of the config backup folder.",
      "alert": "Any read of the config backups by something other than the backup job alerts.",
      "respond": "Assume the secrets inside are known; rotate Proxmox tokens and Kubernetes secrets."
     }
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
     ],
     "why": "Patching without downtime is the upkeep a cloud does for you.",
     "break": "Patch the control-plane host and note what you lose.",
     "attack": {
      "surface": "low",
      "why": "Unpatched systems carry bugs that already have fixes.",
      "try": "List pending security updates everywhere, including erdtree and NAS firmware; expect none over a month old.",
      "fix": "Patch monthly."
     },
     "defend": {
      "signal": "node_exporter's textfile collector reports pending updates on each machine.",
      "alert": "Security updates pending for more than 30 days on any machine alert.",
      "respond": "Run the upgrade drill on that machine this week."
     },
     "aws": "Rolling updates"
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
     ],
     "why": "Attacks show up in logs first, but only if the logs leave the machine and you can search them.",
     "break": "Stop Alloy on one host and see whether anything tells you its logs went quiet.",
     "attack": {
      "surface": "high",
      "why": "Logs hold usernames, hostnames and stray tokens, and Loki has no login by default.",
      "try": "From a lab VM, query Loki's API on port 3100; expect it refused.",
      "fix": "Keep Loki behind the ingress login and a NetworkPolicy."
     },
     "defend": {
      "signal": "An attacker stops the log shipper first, so the host goes quiet in Loki.",
      "alert": "Any host or node sending no logs for 10 minutes alerts.",
      "respond": "Check the host from its console before trusting anything it logs again."
     },
     "aws": "CloudWatch Logs"
    },
    {
     "id": "wt-audit",
     "title": "Audit trail",
     "do": "Turn on the k3s API audit log at `Metadata` level, and ship it with Proxmox and sshd logs to Loki.",
     "proof": "`kubectl get secrets -A` shows up in Loki within a minute, with your user name.",
     "prep": [
      "obs:logs",
      "k8s:components"
     ],
     "why": "Logs say what happened; an audit trail says who did it.",
     "break": "Delete a pod and work out who did it and when, from Loki alone.",
     "attack": {
      "surface": "high",
      "why": "An intruder with root on a machine edits its local logs to hide.",
      "try": "On a test VM, delete lines from `/var/log/auth.log`; expect Loki's copy unchanged.",
      "fix": "Ship logs off each machine as they're written, and limit who can delete in Loki."
     },
     "defend": {
      "signal": "Logging that stops, or an audit policy that changes, leaves a gap in Loki.",
      "alert": "A k3s server's audit log quiet for 30 minutes, or a host's auth log for 6 hours, alerts.",
      "respond": "Compare the machine's local logs with Loki's copy; the missing lines show what was hidden."
     },
     "aws": "CloudTrail"
    },
    {
     "id": "wt-page",
     "title": "Alerts reach you",
     "do": "Route Alertmanager and Loki's alert rules to a push app on your phone, such as a self-hosted ntfy.",
     "proof": "`amtool alert add test` makes your phone buzz within a minute.",
     "prep": [
      "obs:alerts"
     ],
     "why": "An alert nobody sees is just another log line.",
     "break": "Stop Alertmanager and see whether anything tells you alerts have stopped.",
     "attack": {
      "surface": "low",
      "why": "An attacker who can silence alerts works unseen.",
      "try": "From a lab VM, create a silence through Alertmanager's API; expect it refused.",
      "fix": "Keep Alertmanager behind the ingress login."
     },
     "defend": {
      "signal": "Alertmanager's always-firing Watchdog alert stops when alerting breaks.",
      "alert": "An offsite dead man's switch, such as Healthchecks.io, alerts when the Watchdog stops.",
      "respond": "Fix Alertmanager and Prometheus first, since every other alert depends on them."
     },
     "aws": "SNS"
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
