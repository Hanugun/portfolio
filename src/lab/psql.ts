// One database connection for the checks: a running psql program that is given one statement at a time.
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import type { Outcome } from './database.ts';
import { oneLine } from './program.ts';
import type { Sql, Value } from './types.ts';

export class Connection {
  readonly schema: string;
  private psql: ChildProcessWithoutNullStreams;
  private heard = '';
  private complaint = '';
  private asked = 0;
  private wake = () => {};

  constructor(schema: string) {
    this.schema = schema;
    const settings = `-c search_path=${schema} -c lock_timeout=3s -c client_min_messages=error`;
    this.psql = spawn('psql', ['--no-psqlrc', '--no-password', '--quiet', '--csv', '--set', 'VERBOSITY=sqlstate'], { env: { ...process.env, PGOPTIONS: settings, PGAPPNAME: schema } });
    this.psql.stdout.setEncoding('utf8').on('data', text => { this.heard += text; this.wake(); });
    this.psql.stderr.setEncoding('utf8').on('data', text => { this.complaint = (this.complaint + text).slice(-500); });
    this.psql.stdin.on('error', () => {}); // the server is stopped on purpose in some runs
    this.psql.on('error', error => { throw new Error(`These checks need the psql program: ${error.message}`); });
    this.psql.once('close', () => this.wake());
  }

  /** Values are sent apart from the text, never pasted into it. */
  async run(text: string, values: Value[] = []): Promise<Outcome> {
    let n = 0;
    const numbered = text.replace(/\?/g, () => `$${++n}`);
    const bind = values.length ? `\\bind ${values.map(value => `'${String(value).replaceAll("'", "''")}'`).join(' ')} \\g` : ';';
    const end = `answered ${++this.asked}`;
    this.psql.stdin.write(`${numbered} ${bind}\n\\echo ${end} :ERROR :SQLSTATE\n`);
    const [table, failed, code] = await this.until(end);
    return failed === 'true' ? { error: code } : { value: readCsv(table) };
  }

  private async until(end: string): Promise<string[]> {
    for (;;) {
      const at = this.heard.indexOf(end);
      const stop = at < 0 ? -1 : this.heard.indexOf('\n', at);
      if (stop > 0) {
        const table = this.heard.slice(0, at);
        const [failed, code] = this.heard.slice(at + end.length, stop).trim().split(' ');
        this.heard = this.heard.slice(stop + 1);
        return [table, failed, code];
      }
      if (this.psql.exitCode !== null) throw new Error(`psql has stopped. ${this.complaint.trim()}\nIs PostgreSQL running, and are PGHOST, PGPORT and PGUSER set? With a password, PGPASSWORD too.`);
      await new Promise<void>(resolve => { this.wake = resolve; });
    }
  }

  /** The shop's code uses this in place of the model. */
  readonly sql: Sql = async (text, ...values) => {
    const outcome = await this.run(oneLine(text), values);
    if ('error' in outcome) throw Object.assign(new Error(`PostgreSQL error ${outcome.error}`), { code: outcome.error });
    return outcome.value;
  };

  async close() {
    const gone = new Promise(resolve => this.psql.once('exit', resolve));
    this.psql.stdin.end();
    await gone;
  }
  /** What the database sees when the server's process is killed in the middle of its work. */
  async kill() {
    if (this.psql.exitCode !== null || this.psql.signalCode) return;
    const gone = new Promise(resolve => this.psql.once('exit', resolve));
    this.psql.kill('SIGKILL');
    await gone;
  }
}

function readCsv(table: string): Record<string, Value>[] {
  const [names, ...rows] = table.replaceAll('\r', '').split('\n').filter(Boolean).map(line => line.split(','));
  return rows.map(row => Object.fromEntries(row.map((text, i) => [names[i], /^-?\d+$/.test(text) ? Number(text) : text])));
}
