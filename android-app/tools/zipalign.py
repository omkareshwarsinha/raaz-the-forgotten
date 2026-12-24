#!/usr/bin/env python3
"""Minimal zipalign: pad stored ZIP entries so their data is aligned.

Usage: zipalign.py input.apk output.apk [alignment]
Honors 4096-byte alignment for shared libraries, 4 bytes otherwise.
"""
import struct
import sys
import zipfile
from pathlib import Path

ALIGNMENT_EXTRA_ID = 0xD935


def padding_extra(header_offset: int, name_len: int, alignment: int) -> bytes:
    remainder = (header_offset + 30 + name_len) % alignment
    needed = (alignment - remainder) % alignment
    extra_len = needed
    if extra_len < 4:
        extra_len += alignment if alignment > 4 else 4
    payload = extra_len - 4
    return struct.pack('<HH', ALIGNMENT_EXTRA_ID, payload) + b'\x00' * payload


def align(source: Path, target: Path, default_alignment: int = 4) -> None:
    with zipfile.ZipFile(source) as src, zipfile.ZipFile(target, 'w') as dst:
        for info in src.infolist():
            data = src.read(info)
            out = zipfile.ZipInfo(info.filename, info.date_time)
            out.compress_type = info.compress_type
            out.comment = info.comment
            out.extra = b''
            out.internal_attr = info.internal_attr
            out.external_attr = info.external_attr
            out.create_system = info.create_system

            if info.compress_type == zipfile.ZIP_STORED and not info.is_dir():
                alignment = 4096 if info.filename.endswith('.so') else default_alignment
                name_len = len(info.filename.encode('utf-8'))
                out.extra = padding_extra(dst.fp.tell(), name_len, alignment)
            dst.writestr(out, data)

    with zipfile.ZipFile(target) as check:
        bad = check.testzip()
        if bad is not None:
            raise SystemExit(f'corrupt entry after alignment: {bad}')
        for info in check.infolist():
            if info.compress_type != zipfile.ZIP_STORED or info.is_dir():
                continue
            alignment = 4096 if info.filename.endswith('.so') else default_alignment
            with open(target, 'rb') as handle:
                handle.seek(info.header_offset)
                header = handle.read(30)
                name_len, extra_len = struct.unpack('<HH', header[26:30])
                data_offset = info.header_offset + 30 + name_len + extra_len
            if data_offset % alignment != 0:
                raise SystemExit(f'{info.filename} is not {alignment}-byte aligned ({data_offset})')

    print(f'aligned {source.name} -> {target.name}')


if __name__ == '__main__':
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    align(Path(sys.argv[1]), Path(sys.argv[2]), int(sys.argv[3]) if len(sys.argv) > 3 else 4)
