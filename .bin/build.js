#!/usr/bin/env node
/**
 * Build shim for four-part theme versions.
 *
 * The WordPress scripts build toolchain normalizes package.json with semver,
 * which rejects versions such as 2.0.1.1. Run the builds with a temporary
 * three-part version and restore the real version afterwards.
 */
const fs = require( 'fs' );
const { execSync } = require( 'child_process' );

const file = 'package.json';
const raw = fs.readFileSync( file, 'utf8' );
const match = raw.match( /"version"\s*:\s*"([^"]+)"/ );

if ( ! match ) {
	throw new Error( 'No version field found in package.json' );
}

const version = match[1];
const tempVersion = version.split( '.' ).slice( 0, 3 ).join( '.' );
const changed = tempVersion !== version;

if ( changed ) {
	fs.writeFileSync( file, raw.replace( match[0], `"version": "${ tempVersion }"` ) );
}

try {
	execSync( 'npm run build:adminInfo', { stdio: 'inherit' } );
	execSync( 'npm run build:adminNotice', { stdio: 'inherit' } );
	execSync( 'npm run build:editor', { stdio: 'inherit' } );
	execSync( 'npm run build:public', { stdio: 'inherit' } );
} finally {
	if ( changed ) {
		fs.writeFileSync( file, raw );
	}
}
