#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/a284083a294a7c19b49c32dd868e7388d61448cd5d111d23a17aeadcc91ea1f7/contract';
import endContract from '../../snapshots/a284083a294a7c19b49c32dd868e7388d61448cd5d111d23a17aeadcc91ea1f7/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/ecefdd1a8dc089e081b8a3d3c10602bc6c0fcab9cd0788fd04fd239873887475/contract';
import startContract from '../../snapshots/ecefdd1a8dc089e081b8a3d3c10602bc6c0fcab9cd0788fd04fd239873887475/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropColumn({ schema: 'public', table: 'placeSettings', column: 'address' }),
      this.dropColumn({ schema: 'public', table: 'placeSettings', column: 'email' }),
      this.dropColumn({ schema: 'public', table: 'placeSettings', column: 'name' }),
      this.dropColumn({ schema: 'public', table: 'placeSettings', column: 'phone' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
