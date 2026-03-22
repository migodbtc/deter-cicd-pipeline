<?php

namespace App\Jobs;

use App\Models\CsvArchive;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Symfony\Component\Process\Exception\ProcessFailedException;
use Symfony\Component\Process\Process;
use Throwable;

class ProcessCsvArchiveJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 2;

    public int $timeout = 600;

    public function __construct(public int $archiveId)
    {
    }

    public function handle(): void
    {
        $archive = CsvArchive::query()->find($this->archiveId);

        if (! $archive) {
            return;
        }

        $pythonBinary = config('pccnet.python_worker.binary', 'python');
        $scriptPath = config('pccnet.python_worker.script_path', base_path('../python/main.py'));

        $process = new Process([
            $pythonBinary,
            $scriptPath,
            'parse-csv',
            '--archive-id',
            (string) $this->archiveId,
            '--storage-root',
            storage_path('app'),
        ], base_path());

        $process->setTimeout(600);
        $process->run();

        if (! $process->isSuccessful()) {
            throw new ProcessFailedException($process);
        }

        $output = trim($process->getOutput());

        if ($output !== '') {
            $decoded = json_decode($output, true);
            if (is_array($decoded) && isset($decoded['summary'])) {
                $archive->update([
                    'validation_notes' => 'Processed by Python worker: '.$decoded['summary'],
                ]);
            }
        }
    }

    public function failed(Throwable $exception): void
    {
        CsvArchive::query()->whereKey($this->archiveId)->update([
            'validation_status' => 'rejected',
            'validation_notes' => 'Python processing failed: '.$exception->getMessage(),
        ]);
    }
}
