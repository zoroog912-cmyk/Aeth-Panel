<?php

namespace Pterodactyl\Services\Eggs\Sharing;

use Ramsey\Uuid\Uuid;
use Illuminate\Support\Arr;
use Pterodactyl\Models\Egg;
use Pterodactyl\Models\Nest;
use Illuminate\Http\UploadedFile;
use Pterodactyl\Models\EggVariable;
use Illuminate\Database\ConnectionInterface;
use Illuminate\Database\QueryException;
use Pterodactyl\Services\Eggs\EggParserService;
use Pterodactyl\Exceptions\Model\DataValidationException;
use Pterodactyl\Exceptions\Service\InvalidFileUploadException;

class EggImporterService
{
    public function __construct(protected ConnectionInterface $connection, protected EggParserService $parser)
    {
    }

    /**
     * Take an uploaded JSON file and parse it into a new egg.
     *
     * @throws \Pterodactyl\Exceptions\Service\InvalidFileUploadException|\Throwable
     */
    public function handle(UploadedFile $file, int $nest): Egg
    {
        $parsed = $this->parser->handle($file);

        /** @var Nest $nest */
        $nest = Nest::query()->with('eggs', 'eggs.variables')->findOrFail($nest);

        try {
            return $this->connection->transaction(function () use ($nest, $parsed) {
                $egg = (new Egg())->forceFill([
                    'uuid' => Uuid::uuid4()->toString(),
                    'nest_id' => $nest->id,
                    'author' => Arr::get($parsed, 'author'),
                    'copy_script_from' => null,
                ]);

                $egg = $this->parser->fillFromParsed($egg, $parsed);
                $egg->save();

                foreach ($parsed['variables'] ?? [] as $variable) {
                    EggVariable::query()->forceCreate(array_merge($variable, ['egg_id' => $egg->id]));
                }

                return $egg;
            });
        } catch (DataValidationException $exception) {
            throw new InvalidFileUploadException(
                'The egg file could not be imported because its data failed validation: ' . implode(' ', $exception->getMessageBag()->all()),
                $exception
            );
        } catch (QueryException $exception) {
            throw new InvalidFileUploadException(
                'The egg file could not be imported because its data could not be saved to the database. Check the panel logs for more details.',
                $exception
            );
        }
    }
}
