// The map. Each line is a deck; each station is one topic (tag) in it.
// A station needs the one before it on its line, plus any station named in `needs` as "deck:tag".
window.PATH = {
  lines: [
    { deck: 'linux', code: 'L', color: '#59c2ff', stations: [
      { t: 'files', title: 'Files and directories' },
      { t: 'perms', title: 'Permissions and users' },
      { t: 'text', title: 'Reading text' },
      { t: 'process', title: 'Processes and sockets' },
      { t: 'system', title: 'System and services' } ] },
    { deck: 'shell', code: 'S', color: '#7fd962', stations: [
      { t: 'redirect', title: 'Redirects and pipes', needs: ['linux:files'] },
      { t: 'vars', title: 'Variables' },
      { t: 'text', title: 'Text tools', needs: ['linux:text'] },
      { t: 'control', title: 'Control and cron' },
      { t: 'script', title: 'Scripts' } ] },
    { deck: 'net', code: 'N', color: '#ffb454', stations: [
      { t: 'ports', title: 'Well-known ports' },
      { t: 'osi', title: 'The OSI layers' },
      { t: 'ip', title: 'IP and subnets' },
      { t: 'dns', title: 'DNS records' },
      { t: 'tcp', title: 'TCP and UDP' },
      { t: 'http', title: 'HTTP status codes' },
      { t: 'tools', title: 'Diagnostic tools', needs: ['linux:process'] } ] },
    { deck: 'git', code: 'G', color: '#f07178', stations: [
      { t: 'basics', title: 'Daily workflow' },
      { t: 'branches', title: 'Branches' },
      { t: 'remotes', title: 'Remotes' },
      { t: 'undo', title: 'Undoing things' } ] },
    { deck: 'docker', code: 'D', color: '#c792ea', stations: [
      { t: 'run', title: 'Running containers', needs: ['linux:process'] },
      { t: 'images', title: 'Images' },
      { t: 'dockerfile', title: 'Dockerfile' },
      { t: 'compose', title: 'Compose' } ] },
    { deck: 'k8s', code: 'K', color: '#82aaff', stations: [
      { t: 'objects', title: 'Objects', needs: ['docker:images', 'net:ports'] },
      { t: 'kubectl', title: 'kubectl basics' },
      { t: 'workloads', title: 'Workloads' },
      { t: 'components', title: 'Control plane' },
      { t: 'cluster', title: 'Cluster ops' },
      { t: 'debug', title: 'Troubleshooting' } ] },
    { deck: 'go', code: 'Go', color: '#4dd0e1', stations: [
      { t: 'basics', title: 'Basics' },
      { t: 'types', title: 'Types' },
      { t: 'errors', title: 'Errors and defer' },
      { t: 'concurrency', title: 'Concurrency' },
      { t: 'tooling', title: 'Toolchain' } ] },
    { deck: 'python', code: 'P', color: '#ffd866', stations: [
      { t: 'idioms', title: 'Idioms' },
      { t: 'functions', title: 'Functions' },
      { t: 'classes', title: 'Classes' },
      { t: 'errors', title: 'Errors and files' },
      { t: 'tooling', title: 'Tooling' } ] },
  ]
};
